import { useMemo, type FC } from "react";
import * as THREE from "three";
import { lighting } from "../../styles/tokens";

const vertex = /* glsl */ `
  varying vec3 vWorldN;
  varying vec3 vView;
  void main() {
    vWorldN = normalize(mat3(modelMatrix) * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;
const fragment = /* glsl */ `
  uniform vec3 uSun;
  uniform float uShell;     // shell radius / planet radius
  uniform float uStrength;
  uniform vec3 uInner;
  uniform vec3 uOuter;
  uniform float uPower;
  varying vec3 vWorldN;
  varying vec3 vView;
  void main() {
    vec3 V = normalize(vView);
    vec3 N = normalize(vWorldN);
    // Back-face of the shell: |N·V| falls to 0 at the shell edge and equals c0 at the planet limb.
    float c = abs(dot(N, V));
    float c0 = sqrt(max(1.0 - 1.0 / (uShell * uShell), 0.0001));
    float g = pow(clamp(c / c0, 0.0, 1.0), uPower);
    float ndl = dot(N, normalize(uSun));
    float day = smoothstep(-0.45, 0.55, ndl);
    vec3 col = mix(uOuter, uInner, g);
    // Warm scatter right at the terminator (very restrained).
    float tw = exp(-pow(ndl * 4.0, 2.0));
    col = mix(col, vec3(1.0, 0.62, 0.30), tw * 0.28 * g);
    float a = g * day * uStrength;
    gl_FragColor = vec4(col * a, a);
  }
`;

/** Back-face additive shell: the soft atmospheric halo that wraps a planet's limb. */
export const Atmosphere: FC<{
  planetRadius?: number;
  shell?: number;
  strength?: number;
  segments?: number;
  sun?: readonly [number, number, number];
  inner?: [number, number, number];
  outer?: [number, number, number];
  power?: number;
}> = ({
  planetRadius = 1,
  shell = 1.07,
  strength = 0.95,
  segments = 96,
  sun = lighting.sunDirection,
  inner = [0.34, 0.62, 1.0],
  outer = [0.08, 0.26, 0.9],
  power = 3.4,
}) => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          uSun: { value: new THREE.Vector3(...sun).normalize() },
          uShell: { value: shell },
          uStrength: { value: strength },
          uInner: { value: new THREE.Vector3(...inner) },
          uOuter: { value: new THREE.Vector3(...outer) },
          uPower: { value: power },
        },
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shell, power],
  );
  material.uniforms.uStrength.value = strength;
  material.uniforms.uSun.value.set(sun[0], sun[1], sun[2]).normalize();
  material.uniforms.uInner.value.set(inner[0], inner[1], inner[2]);
  material.uniforms.uOuter.value.set(outer[0], outer[1], outer[2]);
  return (
    <mesh scale={planetRadius * shell} material={material}>
      <sphereGeometry args={[1, segments, segments]} />
    </mesh>
  );
};
