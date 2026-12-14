import { useMemo, type FC } from "react";
import * as THREE from "three";

const vertex = /* glsl */ `
  varying vec3 vP;
  varying vec3 vN;
  varying vec3 vW;
  void main() {
    vP = position;
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vW = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const fragment = /* glsl */ `
  uniform float uTime;
  varying vec3 vP;
  varying vec3 vN;
  varying vec3 vW;
  float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.1; a *= 0.5; } return s; }
  void main() {
    vec3 p = normalize(vP) * 2.4;
    float g = fbm(p + vec3(0.0, uTime * 0.06, 0.0)) * 0.62 + fbm(p * 3.4 - vec3(uTime * 0.09)) * 0.38;
    vec3 cool = vec3(0.80, 0.30, 0.06);
    vec3 mid = vec3(1.0, 0.62, 0.17);
    vec3 hot = vec3(1.0, 0.92, 0.70);
    vec3 c = mix(cool, mid, smoothstep(0.28, 0.55, g));
    c = mix(c, hot, smoothstep(0.52, 0.82, g));
    float ndv = clamp(dot(normalize(vN), normalize(cameraPosition - vW)), 0.0, 1.0);
    c *= mix(0.55, 1.18, pow(ndv, 0.55));
    gl_FragColor = vec4(c * 1.3, 1.0);
  }
`;

let glowTex: THREE.CanvasTexture | null = null;
const getGlow = (): THREE.CanvasTexture => {
  if (glowTex) return glowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,244,214,1)");
  g.addColorStop(0.12, "rgba(255,214,140,0.65)");
  g.addColorStop(0.4, "rgba(255,150,60,0.16)");
  g.addColorStop(1, "rgba(255,120,40,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
};

/** Procedural Sun: roiling granulation + two additive glow billboards (tight core, wide corona). */
export const Sun: FC<{ radius?: number; position?: [number, number, number]; time?: number; glow?: number }> = ({ radius = 0.55, position = [0, 0, 0], time = 0, glow = 1 }) => {
  const material = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: { uTime: { value: 0 } } }), []);
  material.uniforms.uTime.value = time;
  const tex = useMemo(getGlow, []);
  return (
    <group position={position}>
      <mesh scale={radius} material={material}>
        <sphereGeometry args={[1, 96, 96]} />
      </mesh>
      <sprite scale={[radius * 5.5 * glow, radius * 5.5 * glow, 1]}>
        <spriteMaterial map={tex} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.9} />
      </sprite>
      <sprite scale={[radius * 14 * glow, radius * 14 * glow, 1]}>
        <spriteMaterial map={tex} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.22} />
      </sprite>
    </group>
  );
};

/** Additive glow billboard — for satellites, stars-of-interest and markers. */
export const Glow: FC<{ position: [number, number, number]; size?: number; opacity?: number; color?: string }> = ({ position, size = 0.2, opacity = 1, color = "#ffffff" }) => {
  const tex = useMemo(getGlow, []);
  return (
    <sprite position={position} scale={[size, size, 1]}>
      <spriteMaterial map={tex} color={color} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={opacity} />
    </sprite>
  );
};
