import * as THREE from "three";

/**
 * World → screen projection that mirrors <SpaceStage>'s camera exactly, so DOM callouts,
 * reticles and leader lines can be anchored to 3D objects deterministically.
 */
export type CamSpec = {
  position: [number, number, number];
  lookAt?: [number, number, number];
  fov?: number;
  width?: number;
  height?: number;
};

export type Projected = { x: number; y: number; depth: number; visible: boolean };

export const makeProjector = ({ position, lookAt = [0, 0, 0], fov = 30, width = 1920, height = 1080 }: CamSpec) => {
  const cam = new THREE.PerspectiveCamera(fov, width / height, 0.1, 400);
  cam.position.set(...position);
  cam.lookAt(...lookAt);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3();
  return (p: [number, number, number]): Projected => {
    v.set(p[0], p[1], p[2]).project(cam);
    return { x: (v.x * 0.5 + 0.5) * width, y: (-v.y * 0.5 + 0.5) * height, depth: v.z, visible: v.z > -1 && v.z < 1 };
  };
};

/** Pixels per world unit on the focal plane `distance` away from the camera. */
export const pxPerUnit = (distance: number, fov = 30, height = 1080): number =>
  height / (2 * distance * Math.tan((fov * Math.PI) / 360));
