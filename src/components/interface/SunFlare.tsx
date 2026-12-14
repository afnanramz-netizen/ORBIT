import type { FC } from "react";

/**
 * Restrained lens glow where the Sun crests a planet's limb: a tight amber core, a wide soft
 * halo and one thin anamorphic streak in atmospheric blue. Screen-blended, never clipping.
 */
export const SunFlare: FC<{ x: number; y: number; intensity?: number }> = ({ x, y, intensity = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, pointerEvents: "none", mixBlendMode: "screen", opacity: Math.min(1, intensity) }}>
    <div style={{ position: "absolute", left: -520, top: -520, width: 1040, height: 1040, background: "radial-gradient(closest-side, rgba(242,180,98,0.30), rgba(242,180,98,0.08) 45%, rgba(242,180,98,0))" }} />
    <div style={{ position: "absolute", left: -120, top: -120, width: 240, height: 240, background: "radial-gradient(closest-side, rgba(255,236,205,0.85), rgba(255,214,150,0.22) 40%, rgba(255,214,150,0))" }} />
    <div style={{ position: "absolute", left: -420, top: -1, width: 840, height: 2, background: "linear-gradient(90deg, rgba(143,203,255,0), rgba(143,203,255,0.4) 40%, rgba(255,240,220,0.85) 50%, rgba(143,203,255,0.4) 60%, rgba(143,203,255,0))", filter: "blur(1.2px)" }} />
  </div>
);
