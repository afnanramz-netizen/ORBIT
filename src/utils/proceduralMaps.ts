import * as THREE from "three";
import { mulberry32 } from "./seeded";

/**
 * Seeded, seamless (3-D noise sampled on the sphere) equirectangular maps for bodies we have no photography for.
 * Used for Venus (cloud-top swirls) and Uranus (faint cyan banding). Deterministic: same pixels every render.
 */
const makeNoise = (seed: number) => {
  const r = mulberry32(seed);
  const perm = new Uint8Array(512);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const val = new Float32Array(256).map(() => r());
  const h = (x: number, y: number, z: number) => val[perm[(perm[(perm[x & 255] + y) & 255] + z) & 255]];
  const sm = (t: number) => t * t * (3 - 2 * t);
  const noise = (x: number, y: number, z: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi);
    const l = (a: number, b: number, t: number) => a + (b - a) * t;
    return l(
      l(l(h(xi, yi, zi), h(xi + 1, yi, zi), xf), l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), xf), yf),
      l(l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), xf), l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), xf), yf),
      zf,
    );
  };
  const fbm = (x: number, y: number, z: number, oct = 5) => {
    let a = 0.5, s = 0, f = 1;
    for (let i = 0; i < oct; i++) { s += a * noise(x * f, y * f, z * f); f *= 2.03; a *= 0.5; }
    return s;
  };
  return fbm;
};

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);

export const makeProceduralMap = (kind: "venus" | "uranus", W = 1024, H = 512): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  const fbm = makeNoise(kind === "venus" ? 11 : 29);
  for (let y = 0; y < H; y++) {
    const lat = (0.5 - (y + 0.5) / H) * Math.PI;
    for (let x = 0; x < W; x++) {
      const lon = ((x + 0.5) / W) * Math.PI * 2;
      const px = Math.cos(lat) * Math.cos(lon), py = Math.sin(lat), pz = Math.cos(lat) * Math.sin(lon);
      let col: number[];
      if (kind === "venus") {
        // zonal cloud bands pulled into swirls by domain warping
        const wx = fbm(px * 2.2 + 3, py * 2.2, pz * 2.2) - 0.5;
        const wy = fbm(px * 2.2, py * 2.2 + 7, pz * 2.2) - 0.5;
        const band = Math.sin((py + wy * 0.55) * 11 + fbm(px * 3, py * 3, pz * 3) * 2.4);
        const n = fbm(px * 4 + wx * 1.6, py * 7 + wy * 1.6, pz * 4);
        const t = Math.min(1, Math.max(0, 0.5 + band * 0.22 + (n - 0.5) * 0.9));
        col = mix([198, 160, 96], [246, 230, 186], t);
      } else {
        const n = fbm(px * 2, py * 6, pz * 2);
        const band = 0.5 + 0.5 * Math.sin(py * 9 + n * 1.5);
        const polar = Math.pow(Math.abs(py), 3);
        col = mix([132, 196, 202], [186, 232, 230], 0.55 * band + 0.2 * n + 0.35 * polar);
      }
      const i = (y * W + x) * 4;
      img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
};
