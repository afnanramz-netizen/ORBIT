import { useMemo, type FC } from "react";
import * as THREE from "three";

const vertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragment = /* glsl */ `
  uniform vec3 uBandN;
  uniform float uGain;
  varying vec3 vDir;
  float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.07; a *= 0.5; } return s; }
  void main() {
    vec3 d = normalize(vDir);
    float band = abs(dot(d, normalize(uBandN)));
    float core = exp(-pow(band * 4.2, 2.0));
    float broad = exp(-pow(band * 1.7, 2.0));
    float n = fbm(d * 3.4);
    float n2 = fbm(d * 11.0 + 3.0);
    float dust = smoothstep(0.42, 0.78, fbm(d * 5.5 + 7.0));
    float lum = core * (0.35 + 0.95 * n) * (1.0 - 0.62 * dust) + broad * 0.10 * n2;
    vec3 col = mix(vec3(0.035, 0.07, 0.15), vec3(0.42, 0.52, 0.72), core) * lum;
    col += vec3(0.55, 0.40, 0.22) * exp(-pow(band * 8.0, 2.0)) * smoothstep(0.55, 0.95, n) * 0.07;
    gl_FragColor = vec4(col * uGain, 1.0);
  }
`;

/** Faint Milky-Way band + dust lanes on a distant sphere — gives deep space structure behind the stars. */
export const SkyDome: FC<{ gain?: number; bandNormal?: [number, number, number] }> = ({ gain = 0.55, bandNormal = [0.25, 1, 0.35] }) => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: { uBandN: { value: new THREE.Vector3(...bandNormal) }, uGain: { value: gain } },
        side: THREE.BackSide,
        depthWrite: false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bandNormal[0], bandNormal[1], bandNormal[2]],
  );
  material.uniforms.uGain.value = gain;
  return (
    <mesh renderOrder={-10} material={material} frustumCulled={false}>
      <sphereGeometry args={[220, 48, 32]} />
    </mesh>
  );
};
