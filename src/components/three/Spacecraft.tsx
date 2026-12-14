import { useThree } from "@react-three/fiber";
import { useMemo, type FC } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mulberry32 } from "../../utils/seeded";

/**
 * "Meridian-1" — an ILLUSTRATIVE deep-space orbiter, modelled procedurally:
 * octagonal foil-wrapped bus · parabolic high-gain dish on struts · two 3-panel solar wings ·
 * main-engine bell · RCS pods · radiator · magnetometer boom.
 * Local axes: +Y nose (dish), ±X solar wings, −Y engine.
 */

/** Anchor points (local space) used to pin UI callouts to the craft. */
export const ANCHORS = {
  antenna: [0.0, 1.38, 0.0] as [number, number, number],
  array: [3.05, 0.02, 0.0] as [number, number, number],
  engine: [0.0, -1.1, 0.0] as [number, number, number],
};

const canvasTex = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, srgb = true) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

const makeMaterials = () => {
  const rnd = mulberry32(5);
  // crinkled multi-layer-insulation foil
  const foilBump = canvasTex(256, 256, (ctx) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const x = rnd() * 256, y = rnd() * 256, r = 4 + rnd() * 18;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const v = rnd() > 0.5 ? 255 : 0;
      g.addColorStop(0, `rgba(${v},${v},${v},0.22)`);
      g.addColorStop(1, "rgba(128,128,128,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }, false);
  foilBump.repeat.set(2, 1);
  const foil = new THREE.MeshStandardMaterial({ color: "#c79a3c", metalness: 1, roughness: 0.34, bumpMap: foilBump, bumpScale: 2.2, envMapIntensity: 1.1 });
  const plate = new THREE.MeshStandardMaterial({ color: "#2b3140", metalness: 0.7, roughness: 0.42, envMapIntensity: 0.8 });
  const white = new THREE.MeshStandardMaterial({ color: "#e8ecf1", metalness: 0.12, roughness: 0.42, side: THREE.DoubleSide, envMapIntensity: 0.9 });
  const silver = new THREE.MeshStandardMaterial({ color: "#aab4c2", metalness: 0.95, roughness: 0.28, envMapIntensity: 1.1 });
  const dark = new THREE.MeshStandardMaterial({ color: "#1a1d24", metalness: 0.85, roughness: 0.38 });

  const cells = canvasTex(512, 384, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 512, 384);
    g.addColorStop(0, "#0d2a5a");
    g.addColorStop(0.5, "#153a78");
    g.addColorStop(1, "#0a1f45");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = "rgba(180,205,240,0.55)";
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= 512; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 384); ctx.stroke(); }
    for (let y = 0; y <= 384; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
    ctx.strokeStyle = "rgba(230,240,255,0.9)";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 508, 380);
  });
  const solar = new THREE.MeshStandardMaterial({ map: cells, metalness: 0.55, roughness: 0.28, envMapIntensity: 1.3 });
  return { foil, plate, white, silver, dark, solar };
};

const StudioEnv: FC = () => {
  const gl = useThree((s) => s.gl);
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return tex;
  }, [gl]);
  return <primitive object={env} attach="environment" />;
};

const dishProfile = (() => {
  const pts: THREE.Vector2[] = [];
  const f = 1.25;
  for (let i = 0; i <= 28; i++) {
    const r = (i / 28) * 1.15;
    pts.push(new THREE.Vector2(r, (r * r) / (4 * f)));
  }
  return pts;
})();

export const Spacecraft: FC<{
  position?: [number, number, number];
  scale?: number;
  yaw?: number;
  pitch?: number;
  roll?: number;
  lights?: boolean;
}> = ({ position = [0, 0, 0], scale = 1, yaw = 0, pitch = 0, roll = 0, lights = true }) => {
  const m = useMemo(makeMaterials, []);
  return (
    <>
      <StudioEnv />
      {lights ? (
        <>
          <directionalLight position={[-6, 4, 5]} intensity={3.4} color="#fff1dc" />
          <directionalLight position={[6, -2, 3]} intensity={0.55} color="#6aa9ff" />
          <directionalLight position={[1, 5, -6]} intensity={1.6} color="#cfe3ff" />
          <ambientLight intensity={0.12} color="#4466aa" />
        </>
      ) : null}
      <group position={position} scale={scale} rotation={[pitch, yaw, roll]}>
        {/* bus */}
        <mesh material={m.foil}>
          <cylinderGeometry args={[0.66, 0.66, 0.95, 8, 1]} />
        </mesh>
        <mesh position={[0, 0.5, 0]} material={m.plate}><cylinderGeometry args={[0.7, 0.7, 0.07, 8]} /></mesh>
        <mesh position={[0, -0.5, 0]} material={m.plate}><cylinderGeometry args={[0.7, 0.7, 0.07, 8]} /></mesh>
        {/* radiator + star trackers */}
        <mesh position={[0, 0.02, 0.675]} material={m.silver}><boxGeometry args={[0.52, 0.62, 0.03]} /></mesh>
        {[-0.2, 0.2].map((x) => (
          <mesh key={x} position={[x, 0.36, -0.66]} rotation={[Math.PI / 2, 0, 0]} material={m.dark}><cylinderGeometry args={[0.07, 0.09, 0.16, 20]} /></mesh>
        ))}
        {/* engine */}
        <mesh position={[0, -0.78, 0]} material={m.dark}><cylinderGeometry args={[0.1, 0.3, 0.52, 28, 1, true]} /></mesh>
        <mesh position={[0, -0.62, 0]} material={m.silver}><cylinderGeometry args={[0.14, 0.16, 0.14, 24]} /></mesh>
        {/* RCS pods */}
        {[[0.62, 0.62], [-0.62, 0.62], [0.62, -0.62], [-0.62, -0.62]].map(([x, z], i) => (
          <mesh key={i} position={[x * 0.88, -0.36, z * 0.88]} material={m.dark}><boxGeometry args={[0.12, 0.14, 0.12]} /></mesh>
        ))}
        {/* high-gain dish */}
        <group position={[0, 0.54, 0]} rotation={[-0.14, 0, 0]}>
          <mesh material={m.white}><latheGeometry args={[dishProfile, 72]} /></mesh>
          <mesh position={[0, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.white}><torusGeometry args={[1.15, 0.018, 10, 96]} /></mesh>
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
            const sx = Math.cos(a) * 1.0, sz = Math.sin(a) * 1.0;
            const mid: [number, number, number] = [sx / 2, 0.22 + 0.51 / 2, sz / 2];
            const dir = new THREE.Vector3(-sx, 0.62 - 0.22, -sz).normalize();
            const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
            const L = Math.hypot(sx, sz, 0.4);
            return (
              <mesh key={i} position={mid} quaternion={q} material={m.silver}>
                <cylinderGeometry args={[0.012, 0.012, L, 8]} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.7, 0]} material={m.silver}><coneGeometry args={[0.075, 0.2, 20]} /></mesh>
          <mesh position={[0, 0.62, 0]} material={m.dark}><cylinderGeometry args={[0.05, 0.05, 0.1, 12]} /></mesh>
        </group>
        {/* solar wings */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.7, 0.02, 0]} rotation={[0, 0, side * 0.04]}>
            <mesh position={[side * 0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.silver}><cylinderGeometry args={[0.028, 0.028, 0.46, 12]} /></mesh>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[side * (0.5 + 0.4 + i * 0.86), 0, 0]} material={m.solar}>
                <boxGeometry args={[0.82, 0.028, 0.74]} />
              </mesh>
            ))}
            <mesh position={[side * 1.78, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.silver}><cylinderGeometry args={[0.012, 0.012, 2.62, 8]} /></mesh>
          </group>
        ))}
        {/* magnetometer boom */}
        <mesh position={[0, 0.12, -1.55]} rotation={[Math.PI / 2, 0, 0]} material={m.silver}><cylinderGeometry args={[0.014, 0.014, 1.8, 8]} /></mesh>
        <mesh position={[0, 0.12, -2.45]} material={m.silver}><sphereGeometry args={[0.055, 16, 16]} /></mesh>
      </group>
    </>
  );
};

/** Project-ready world position of a local anchor given the craft's pose. */
export const anchorWorld = (
  a: [number, number, number],
  pose: { position: [number, number, number]; scale: number; yaw: number; pitch: number; roll?: number },
): [number, number, number] => {
  const v = new THREE.Vector3(...a).applyEuler(new THREE.Euler(pose.pitch, pose.yaw, pose.roll ?? 0)).multiplyScalar(pose.scale);
  return [v.x + pose.position[0], v.y + pose.position[1], v.z + pose.position[2]];
};
