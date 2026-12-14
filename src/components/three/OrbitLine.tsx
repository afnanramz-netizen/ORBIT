import { useThree } from "@react-three/fiber";
import { useEffect, useMemo, type FC } from "react";
import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";

/**
 * Crisp, constant-pixel-width orbit path (Line2) that can draw on and tilt.
 * Width is in CSS pixels at the film's 1920×1080 authoring size, so it stays consistent at any render scale.
 */
export const OrbitLine: FC<{
  radius: number;
  progress?: number;
  color?: string;
  opacity?: number;
  width?: number;
  dashed?: boolean;
  segments?: number;
  tilt?: [number, number]; // [about X, about Z]
  center?: [number, number, number];
  squash?: number; // ellipse minor/major
}> = ({ radius, progress = 1, color = "#8FCBFF", opacity = 0.4, width = 1.3, dashed = false, segments = 256, tilt = [0, 0], center = [0, 0, 0], squash = 1 }) => {
  const size = useThree((s) => s.size);
  const { line, material, geometry } = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push(Math.cos(a) * radius, 0, Math.sin(a) * radius * squash);
    }
    const g = new LineGeometry();
    g.setPositions(pts);
    const m = new LineMaterial({ color: new THREE.Color(color).getHex(), linewidth: width, transparent: true, opacity, depthWrite: false, dashed, dashSize: 0.12, gapSize: 0.1 });
    const l = new Line2(g, m);
    if (dashed) l.computeLineDistances();
    return { line: l, material: m, geometry: g };
  }, [radius, color, width, dashed, segments, squash]); // eslint-disable-line react-hooks/exhaustive-deps

  material.resolution.set(size.width, size.height);
  material.opacity = opacity;
  (geometry as unknown as { instanceCount: number }).instanceCount = Math.max(0, Math.floor(segments * Math.min(1, progress)));

  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  return (
    <group position={center} rotation={[tilt[0], 0, tilt[1]]}>
      <primitive object={line} />
    </group>
  );
};
