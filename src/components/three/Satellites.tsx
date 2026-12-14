import { useThree } from "@react-three/fiber";
import { useEffect, useMemo, type FC } from "react";
import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { SHELLS, type Sat } from "../../data/satellites";

const D2R = Math.PI / 180;

/** Position of an orbiting body on its tilted circular orbit, in globe-radius units × `R`. */
export const satPosition = (inc: number, raan: number, r: number, theta: number, R: number): THREE.Vector3 => {
  const v = new THREE.Vector3(Math.cos(theta) * r * R, 0, Math.sin(theta) * r * R);
  return v.applyEuler(new THREE.Euler(inc * D2R, raan, 0, "YXZ"));
};

export const selectedPosition = (s: Sat, t: number, R: number) => satPosition(s.incDeg, s.raan, s.rScene, s.phase + (t / s.sim) * Math.PI * 2, R);

const ptsVertex = /* glsl */ `
  uniform float uScale;
  uniform float uSize;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uSize * uScale;
    gl_Position = projectionMatrix * mv;
  }
`;
const ptsFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = pow(smoothstep(1.0, 0.0, d), 2.0) * uAlpha;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

/** The ambient swarm — a few hundred simulated satellites, moving on their shells. */
export const Constellation: FC<{ time: number; R: number; alpha?: number }> = ({ time, R, alpha = 1 }) => {
  const dpr = useThree((s) => s.viewport.dpr);
  const total = SHELLS.reduce((a, s) => a + s.n, 0);
  const { geo, mat } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    const m = new THREE.ShaderMaterial({
      vertexShader: ptsVertex,
      fragmentShader: ptsFragment,
      uniforms: { uScale: { value: 1 }, uSize: { value: 8.5 }, uColor: { value: new THREE.Color(0.62, 0.84, 1.0) }, uAlpha: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geo: g, mat: m };
  }, [total]);
  mat.uniforms.uScale.value = dpr;
  mat.uniforms.uAlpha.value = alpha;
  const arr = geo.attributes.position.array as Float32Array;
  let k = 0;
  SHELLS.forEach((s, si) => {
    for (let i = 0; i < s.n; i++) {
      const th = (i / s.n) * Math.PI * 2 + si * 0.37 + (time / s.sim) * Math.PI * 2;
      const v = satPosition(s.inc, s.raan, s.r, th, R);
      arr[k++] = v.x; arr[k++] = v.y; arr[k++] = v.z;
    }
  });
  geo.attributes.position.needsUpdate = true;
  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={3} />;
};

/** Generic polyline (Line2) from world points. */
export const PolyLine: FC<{ points: THREE.Vector3[]; color?: string; width?: number; opacity?: number; dashed?: boolean }> = ({ points, color = "#8FCBFF", width = 1.4, opacity = 0.8, dashed = false }) => {
  const size = useThree((s) => s.size);
  const key = points.length + ":" + (points[0]?.x ?? 0).toFixed(3) + (points[points.length - 1]?.z ?? 0).toFixed(3);
  const { line, g, m } = useMemo(() => {
    const geo = new LineGeometry();
    geo.setPositions(points.flatMap((p) => [p.x, p.y, p.z]));
    const mat = new LineMaterial({ color: new THREE.Color(color).getHex(), linewidth: width, transparent: true, opacity, depthWrite: false, dashed, dashSize: 0.06, gapSize: 0.05 });
    const l = new Line2(geo, mat);
    if (dashed) l.computeLineDistances();
    return { line: l, g: geo, m: mat };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, color, width, dashed]);
  m.resolution.set(size.width, size.height);
  m.opacity = opacity;
  useEffect(() => () => { g.dispose(); m.dispose(); }, [g, m]);
  return <primitive object={line} />;
};

/** Coverage footprint of a satellite: a ring on the surface plus spokes back to the satellite. */
export const Footprint: FC<{ sat: THREE.Vector3; R: number; angle?: number; opacity?: number }> = ({ sat, R, angle = 0.42, opacity = 1 }) => {
  const dir = sat.clone().normalize();
  const helper = Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const u = new THREE.Vector3().crossVectors(dir, helper).normalize();
  const v = new THREE.Vector3().crossVectors(dir, u).normalize();
  const ring: THREE.Vector3[] = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    ring.push(dir.clone().multiplyScalar(Math.cos(angle)).add(u.clone().multiplyScalar(Math.sin(angle) * Math.cos(a))).add(v.clone().multiplyScalar(Math.sin(angle) * Math.sin(a))).multiplyScalar(R * 1.004));
  }
  const spokes = [0, 18, 36, 54].map((i) => [sat, ring[i]]);
  return (
    <group>
      <PolyLine points={ring} color="#8FCBFF" width={1.8} opacity={0.9 * opacity} />
      {spokes.map((pts, i) => <PolyLine key={i} points={pts} color="#8FCBFF" width={1} opacity={0.14 * opacity} />)}
    </group>
  );
};

/** Ground track (great circle projected onto the surface) trailing the satellite. */
export const GroundTrack: FC<{ s: Sat; time: number; R: number; trail?: number; opacity?: number }> = ({ s, time, R, trail = 0.34, opacity = 1 }) => {
  const th0 = s.phase + (time / s.sim) * Math.PI * 2;
  const pts: THREE.Vector3[] = [];
  const N = 90;
  for (let i = 0; i <= N; i++) {
    const th = th0 - (i / N) * trail * Math.PI * 2;
    pts.push(satPosition(s.incDeg, s.raan, 1, th, R * 1.006));
  }
  return <PolyLine points={pts} color="#F2B462" width={2} opacity={0.9 * opacity} />;
};
