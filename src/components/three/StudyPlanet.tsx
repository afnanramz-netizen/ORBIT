import { useMemo, type FC } from "react";
import * as THREE from "three";
import { lighting } from "../../styles/tokens";
import { Atmosphere } from "./Atmosphere";

const vertex = /* glsl */ `
  varying vec3 vObj;
  varying vec3 vN;
  varying vec3 vP;
  void main() {
    vObj = position;
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vP = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const fragment = /* glsl */ `
  uniform vec3 uSun;
  uniform float uCloud;
  varying vec3 vObj;
  varying vec3 vN;
  varying vec3 vP;

  float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }

  void main() {
    vec3 p = normalize(vObj);
    float h = fbm(p * 2.3 + 3.1);
    float land = smoothstep(0.505, 0.535, h);
    float detail = fbm(p * 15.0);

    vec3 ocean = mix(vec3(0.006, 0.026, 0.078), vec3(0.020, 0.120, 0.265), smoothstep(0.34, 0.505, h));
    vec3 landCol = mix(vec3(0.070, 0.115, 0.070), vec3(0.380, 0.325, 0.220), smoothstep(0.54, 0.70, h));
    landCol *= 0.55 + 0.9 * detail;
    float ice = smoothstep(0.84, 0.94, abs(p.y) + (h - 0.5) * 0.16);
    vec3 albedo = mix(ocean, landCol, land);
    albedo = mix(albedo, vec3(0.88, 0.93, 1.0), ice);

    // Domain-warped, two-scale cloud deck: swirling weather systems with fine breakup.
    vec3 drift = vec3(uCloud, 0.0, uCloud * 0.6);
    vec3 warp = vec3(fbm(p * 2.6 + 1.3), fbm(p * 2.6 + 4.1), fbm(p * 2.6 + 8.7));
    float cl = fbm(p * 5.2 + warp * 1.7 + drift + 7.0);
    float fine = fbm(p * 22.0 + drift);
    float clouds = smoothstep(0.585, 0.78, cl) * (0.70 + 0.30 * fine);
    clouds = clamp(clouds * 1.05, 0.0, 0.95);

    vec3 N = normalize(vN);
    vec3 L = normalize(uSun);
    vec3 V = normalize(cameraPosition - vP);
    float ndl = dot(N, L);
    float lit = max(ndl, 0.0);
    float day = smoothstep(-0.06, 0.30, ndl);

    vec3 sunCol = vec3(1.0, 0.95, 0.88);
    vec3 surface = albedo * sunCol * lit * 1.25 * (1.0 - 0.45 * clouds); // cloud shadowing
    vec3 cloudCol = vec3(0.94, 0.97, 1.0) * lit * 1.15;
    vec3 col = mix(surface, cloudCol, clouds);

    // Ocean glint
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 110.0) * (1.0 - land) * (1.0 - clouds) * day;
    col += sunCol * spec * 1.4;

    // Limb scatter (on-disc atmosphere)
    float fres = pow(1.0 - max(dot(N, V), 0.0), 4.6);
    col += vec3(0.20, 0.48, 0.95) * fres * (0.06 + 0.62 * smoothstep(-0.30, 0.55, ndl));

    // Twilight band — the only warm note, hugging the terminator
    float tw = exp(-pow(ndl * 6.0, 2.0));
    col += vec3(1.0, 0.52, 0.22) * tw * (0.05 + 0.30 * fres);

    // Night side: faint ambient + sparse amber city lights
    float cityN = fbm(p * 24.0 + 1.7);
    float cities = smoothstep(0.64, 0.72, cityN) * land * (1.0 - ice) * smoothstep(0.06, -0.20, ndl) * (1.0 - clouds * 0.85);
    col += vec3(0.004, 0.010, 0.026) + vec3(1.0, 0.70, 0.34) * cities * 0.85;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * PROCEDURAL LIGHTING STUDY — not the final Earth.
 * Establishes the film's light: one warm Sun key, blue limb scatter, amber twilight,
 * restrained city lights. Phase 3 replaces the albedo with real NASA imagery
 * while keeping this lighting model.
 */
export const StudyPlanet: FC<{
  radius?: number;
  position?: [number, number, number];
  rotationY?: number;
  tilt?: number;
  cloudDrift?: number;
}> = ({ radius = 1, position = [0, 0, 0], rotationY = 0, tilt = 0.41, cloudDrift = 0 }) => {
  const material = useMemo(() => {
    const [x, y, z] = lighting.sunDirection;
    return new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { uSun: { value: new THREE.Vector3(x, y, z).normalize() }, uCloud: { value: 0 } },
    });
  }, []);
  material.uniforms.uCloud.value = cloudDrift;
  return (
    <group position={position}>
      <group rotation={[0, 0, tilt]}>
        <mesh rotation={[0, rotationY, 0]} scale={radius} material={material}>
          <sphereGeometry args={[1, 192, 192]} />
        </mesh>
      </group>
      <Atmosphere planetRadius={radius} />
    </group>
  );
};
