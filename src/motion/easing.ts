import { Easing, interpolate } from "remotion";

/**
 * ORBIT motion language.
 * Everything decelerates like a heavy object in zero-g: fast to leave, long to settle.
 * No bounce, no overshoot — springs are critically damped.
 */
export const ease = {
  /** Default entrance. Expo-out feel, long soft landing. */
  cinematic: Easing.bezier(0.16, 1, 0.3, 1),
  /** Symmetric travel for camera and scene moves. */
  glide: Easing.bezier(0.65, 0, 0.35, 1),
  /** Hard-in, soft-out — circular reveals and wipes. */
  reveal: Easing.bezier(0.77, 0, 0.175, 1),
  /** Exits: accelerate away. */
  exit: Easing.bezier(0.7, 0, 0.84, 0),
  linear: (t: number) => t,
} as const;

/** Spring config: critically damped — no overshoot, ever. */
export const spring = { damping: 200, stiffness: 100, mass: 1 } as const;

/** Motion timing in SECONDS (convert with `sec()` against the composition fps). */
export const timing = {
  micro: 0.2,
  ui: 0.45,
  panel: 0.8,
  scene: 1.2,
  camera: 2.0,
  stagger: 0.06,
} as const;

/** seconds → frames at the given fps. */
export const sec = (s: number, fps = 60): number => Math.round(s * fps);

/**
 * Progress 0→1 across [startFrame, startFrame + durationFrames], clamped & eased.
 * The workhorse of every deterministic animation in the film.
 */
export const progress = (
  frame: number,
  startFrame: number,
  durationFrames: number,
  easing: (t: number) => number = ease.cinematic,
): number =>
  interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
