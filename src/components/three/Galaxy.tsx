import { useThree } from "@react-three/fiber";
import { useMemo, type FC } from "react";
import * as THREE from "three";
import { mulberry32 } from "../../utils/seeded";

const vertex = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  uniform float uScale;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    gl_PointSize = aSize * uScale;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragment = /* glsl */ `
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = pow(smoothstep(1.0, 0.0, d), 2.0);
    gl_FragColor = vec4(vColor * a, a);
  }
`;

/**
 * Illustrative barred-spiral galaxy: a warm bulge, a bar, two grand arms plus feathering,
 * blue-white young stars in the arms, dust gaps and a faint halo. Seeded → identical every frame.
 */
export const Galaxy: FC<{ count?: number; radius?: number; spin?: number; seed?: number }> = ({ count = 42000, radius = 3, spin = 0, seed = 3 }) => {
  const dpr = useThree((s) => s.viewport.dpr);
  const { geo, mat } = useMemo(() => {
    const rnd = mulberry32(seed);
    const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 2;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const arms = 2;
    const pitch = 0.32;
    for (let i = 0; i < count; i++) {
      const kind = rnd();
      let x: number, y: number, z: number, c: [number, number, number], sz: number;
      if (kind < 0.2) {
        // bulge + bar
        const r = Math.pow(rnd(), 1.9) * radius * 0.3;
        const a = rnd() * Math.PI * 2;
        const bar = kind < 0.08 ? 1.9 : 1;
        x = Math.cos(a) * r * bar; y = gauss() * r * 0.5; z = Math.sin(a) * r * (kind < 0.08 ? 0.45 : 1);
        c = [1.0, 0.82 + rnd() * 0.12, 0.55 + rnd() * 0.15]; sz = 2.0 + rnd() * 2.2;
      } else if (kind < 0.9) {
        // spiral arms
        const r = (0.12 + Math.pow(rnd(), 0.85)) * radius;
        const arm = Math.floor(rnd() * arms);
        const th = Math.log(r / (radius * 0.12) + 1) / pitch + (arm / arms) * Math.PI * 2 + gauss() * (0.45 + 0.25 * (r / radius));
        x = Math.cos(th) * r; z = Math.sin(th) * r; y = gauss() * radius * 0.035 * (1.2 - r / radius);
        const t = Math.min(1, r / radius);
        const young = rnd() < 0.55;
        c = young ? [0.62 + 0.2 * rnd(), 0.76 + 0.15 * rnd(), 1.0] : [1.0, 0.86 - 0.1 * t, 0.66 - 0.2 * t];
        const dust = Math.sin(th * 2.0 + r * 3.0) > 0.7 ? 0.35 : 1;
        c = [c[0] * dust, c[1] * dust, c[2] * dust];
        sz = 1.4 + rnd() * 2.0;
      } else {
        // halo
        const r = Math.pow(rnd(), 0.6) * radius * 1.05;
        const a = rnd() * Math.PI * 2;
        const e = Math.acos(2 * rnd() - 1);
        x = Math.sin(e) * Math.cos(a) * r; y = Math.cos(e) * r * 0.45; z = Math.sin(e) * Math.sin(a) * r;
        c = [0.9, 0.78, 0.6]; sz = 1.2 + rnd();
      }
      pos.set([x, y, z], i * 3);
      col.set(c, i * 3);
      size[i] = sz * (0.7 + rnd() * 0.6);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    const m = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: { uScale: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    return { geo: g, mat: m };
  }, [count, radius, seed]);
  mat.uniforms.uScale.value = dpr * 0.62;
  return (
    <group rotation={[0, spin, 0]}>
      <points geometry={geo} material={mat} frustumCulled={false} />
    </group>
  );
};
