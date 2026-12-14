import type { FC, ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ease } from "../../motion/easing";
import type { Transition } from "../../film/timeline";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Wraps one scene and applies its ENTER and EXIT transitions, driven purely by the
 * Sequence-local frame:
 *  - circle: incoming scene is revealed by an expanding circular mask from `origin`.
 *  - depth:  outgoing scene rushes toward camera (scale + blur + fade); incoming settles from slightly closer.
 *  - fade:   fade through black — out over the first half, in over the second.
 */
export const SceneLayer: FC<{ enter?: Transition; exit?: Transition; children: ReactNode }> = ({ enter, exit, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  let opacity = 1;
  let scale = 1;
  let blur = 0;
  let clip: string | undefined;
  let brightness = 1;

  if (enter) {
    const p = clamp01(frame / enter.frames);
    if (enter.kind === "circle") {
      const [ox, oy] = enter.origin ?? [width / 2, height / 2];
      const maxR = Math.hypot(Math.max(ox, width - ox), Math.max(oy, height - oy)) * 1.02;
      const r = ease.reveal(p) * maxR;
      clip = `circle(${r.toFixed(1)}px at ${ox}px ${oy}px)`;
      scale = interpolate(p, [0, 1], [1.05, 1], { easing: ease.cinematic });
    } else if (enter.kind === "depth") {
      const e = ease.cinematic(p);
      opacity *= clamp01(p * 1.8);
      scale *= interpolate(e, [0, 1], [1.16, 1]);
      blur = Math.max(blur, (1 - e) * 14);
    } else {
      opacity *= clamp01((p - 0.5) * 2);
    }
  }

  if (exit) {
    const p = clamp01((frame - (durationInFrames - exit.frames)) / exit.frames);
    if (exit.kind === "depth") {
      const e = ease.glide(p);
      scale *= interpolate(e, [0, 1], [1, 1.32]);
      blur = Math.max(blur, e * 18);
      opacity *= clamp01(1 - (p - 0.15) * 1.3);
      brightness = 1 + e * 0.25;
    } else if (exit.kind === "fade") {
      opacity *= clamp01(1 - p * 2);
    } else {
      // circle: the outgoing scene is covered by the reveal; ease it back a touch for depth
      scale *= interpolate(p, [0, 1], [1, 0.97], { easing: ease.glide });
      brightness = 1 - p * 0.25;
    }
  }

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: "50% 50%",
        filter: blur > 0.05 || brightness !== 1 ? `${blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : ""} ${brightness !== 1 ? `brightness(${brightness.toFixed(3)})` : ""}`.trim() : undefined,
        clipPath: clip,
        willChange: "transform, opacity",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
