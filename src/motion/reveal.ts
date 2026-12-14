import type { CSSProperties } from "react";
import { ease, progress, sec } from "./easing";

/** Standard UI entrance: rise + fade + a touch of blur, all from the Sequence-local frame. */
export const rise = (frame: number, startSec: number, dur = 0.9, dist = 28, blur = 5): CSSProperties => {
  const p = progress(frame, sec(startSec), sec(dur), ease.cinematic);
  return {
    opacity: p,
    transform: p < 1 ? `translateY(${((1 - p) * dist).toFixed(2)}px)` : undefined,
    filter: p < 1 && blur > 0 ? `blur(${((1 - p) * blur).toFixed(2)}px)` : undefined,
  };
};

/** Horizontal entrance from the left/right. */
export const slide = (frame: number, startSec: number, dir: 1 | -1 = 1, dur = 1.0, dist = 60): CSSProperties => {
  const p = progress(frame, sec(startSec), sec(dur), ease.cinematic);
  return { opacity: p, transform: p < 1 ? `translateX(${((1 - p) * dist * dir).toFixed(2)}px)` : undefined };
};

/** Gentle ambient float — a pure function of the frame, so every render agrees. */
export const float = (frame: number, phase = 0, amp = 3, periodSec = 6, fps = 60): number =>
  Math.sin(((frame / fps) / periodSec) * Math.PI * 2 + phase) * amp;

/** Progress with a hold: 0→1 across [start, start+dur] (seconds). */
export const p01 = (frame: number, startSec: number, dur: number, easing = ease.cinematic): number =>
  progress(frame, sec(startSec), sec(dur), easing);
