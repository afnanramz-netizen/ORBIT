import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect, type FC, type ReactNode } from "react";
import { Stars } from "./Stars";

/** Frame-driven camera. Set position/target from the current frame — never from wall time. */
const CameraRig: FC<{ position: [number, number, number]; lookAt: [number, number, number] }> = ({ position, lookAt }) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(position[0], position[1], position[2]);
    camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }, [camera, position[0], position[1], position[2], lookAt[0], lookAt[1], lookAt[2]]);
  return null;
};

/**
 * Standard 3D stage: transparent canvas (DOM space-gradient shows through),
 * 30° lens (a "long" cinematic lens — flatter perspective than the default 75°),
 * and the shared star field.
 */
export const SpaceStage: FC<{
  width: number;
  height: number;
  time?: number;
  cameraPosition?: [number, number, number];
  lookAt?: [number, number, number];
  fov?: number;
  stars?: boolean;
  starSeed?: number;
  children?: ReactNode;
}> = ({ width, height, time = 0, cameraPosition = [0, 0, 6], lookAt = [0, 0, 0], fov = 30, stars = true, starSeed = 7, children }) => (
  <ThreeCanvas
    width={width}
    height={height}
    camera={{ position: cameraPosition, fov, near: 0.1, far: 400 }}
    gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
    style={{ position: "absolute", inset: 0 }}
  >
    <CameraRig position={cameraPosition} lookAt={lookAt} />
    {stars ? <Stars time={time} seed={starSeed} /> : null}
    {children}
  </ThreeCanvas>
);
