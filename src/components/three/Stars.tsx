import { useThree } from "@react-three/fiber";
import { useMemo, type FC } from "react";
import * as THREE from "three";
import { mulberry32 } from "../../utils/seeded";

const vertex = /* glsl */ `
  attribute float aSize;
  attribute float aBright;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uScale;
  varying vec3 vColor;
  varying float vBright;
  void main() {
    // Gentle, deterministic twinkle driven by the frame clock — never by wall time.
    float tw = 0.88 + 0.12 * sin(uTime * 1.6 + aPhase * 6.2831);
    vBright = aBright * tw;
    vColor = aColor;
    gl_PointSize = aSize * uScale;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vBright;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float core = smoothstep(1.0, 0.0, d);
    float a = pow(core, 2.4) * vBright;
    gl_FragColor = vec4(vColor * a, a);
  }
`;

/**
 * Seeded star field on a distant shell. Magnitudes follow a steep power law
 * (most stars faint, a few bright) with a realistic spectral mix: cool white,
 * blue-white and a small share of warm stars.
 */
export const Stars: FC<{ count?: number; radius?: number; seed?: number; time?: number; size?: number }> = ({
  count = 3200,
  radius = 90,
  seed = 7,
  time = 0,
  size = 1,
}) => {
  const dpr = useThree((s) => s.viewport.dpr);
  const { geometry, material } = useMemo(() => {
    const rnd = mulberry32(seed);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    const br = new Float32Array(count);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // uniform direction on a sphere
      const u = rnd() * 2 - 1;
      const t = rnd() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      pos.set([radius * r * Math.cos(t), radius * u, radius * r * Math.sin(t)], i * 3);
      const mag = Math.pow(rnd(), 5); // 0..1, heavily skewed to faint
      sz[i] = 1.1 + mag * 3.6;
      br[i] = 0.28 + mag * 0.72;
      ph[i] = rnd();
      const k = rnd();
      const c = k < 0.58 ? [0.88, 0.92, 1.0] : k < 0.9 ? [0.68, 0.8, 1.0] : [1.0, 0.88, 0.7];
      col.set(c, i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(sz, 1));
    g.setAttribute("aBright", new THREE.BufferAttribute(br, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(ph, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { uTime: { value: 0 }, uScale: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: g, material: m };
  }, [count, radius, seed]);

  material.uniforms.uTime.value = time;
  material.uniforms.uScale.value = dpr * size;

  return <points geometry={geometry} material={material} frustumCulled={false} />;
};
