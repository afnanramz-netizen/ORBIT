import type { FC } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ease, progress, sec } from "../../motion/easing";
import { Text } from "./Text";
import type { TypeStyle } from "../../styles/tokens";

/**
 * Per-character typographic reveal: each glyph rises out of a mask, blur → sharp.
 * Pure interpolation (no timers) → fully deterministic.
 * `startSec` is relative to the parent <Sequence>.
 */
export const SplitReveal: FC<{
  text: string;
  t: TypeStyle;
  color?: string;
  startSec?: number;
  stagger?: number; // seconds between characters
  duration?: number; // seconds per character
  upper?: boolean;
  italic?: boolean;
}> = ({ text, t, color, startSec = 0, stagger = 0.035, duration = 0.9, upper, italic }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chars = Array.from(text);
  return (
    <Text t={t} color={color} upper={upper} italic={italic} style={{ whiteSpace: "pre" }}>
      {chars.map((ch, i) => {
        const p = progress(frame, sec(startSec + i * stagger, fps), sec(duration, fps), ease.cinematic);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", paddingBottom: "0.08em" }}>
            <span
              style={{
                display: "inline-block",
                transform: `translateY(${(1 - p) * 105}%)`,
                opacity: Math.min(1, p * 1.6),
                filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined,
              }}
            >
              {ch === " " ? " " : ch}
            </span>
          </span>
        );
      })}
    </Text>
  );
};
