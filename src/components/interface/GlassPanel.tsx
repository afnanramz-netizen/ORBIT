import type { CSSProperties, FC, ReactNode } from "react";
import { glass, radius as R, shadow } from "../../styles/tokens";

/**
 * The core ORBIT material: smoked glass lit from above.
 * Layers: backdrop blur → tinted gradient fill → specular sheen (top-left) →
 * 1px gradient hairline (brighter on the lit edge) → soft contact shadow.
 */
export const GlassPanel: FC<{
  children?: ReactNode;
  tone?: keyof typeof glass;
  radius?: number;
  padding?: number | string;
  glow?: "blue" | "amber" | "none";
  style?: CSSProperties;
}> = ({ children, tone = "default", radius = R.l, padding = 28, glow = "none", style }) => {
  const g = glass[tone];
  return (
    <div
      style={{
        position: "relative",
        borderRadius: radius,
        padding,
        background: g.fill,
        backdropFilter: `blur(${g.blur}px) saturate(1.45)`,
        WebkitBackdropFilter: `blur(${g.blur}px) saturate(1.45)`,
        boxShadow: [shadow.panel, shadow.inset, glow === "blue" ? shadow.glowBlue : glow === "amber" ? shadow.glowAmber : ""]
          .filter(Boolean)
          .join(", "),
        boxSizing: "border-box",
        ...style,
      }}
    >
      {/* specular sheen */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          background: "radial-gradient(120% 70% at 12% 0%, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0) 55%)",
          pointerEvents: "none",
        }}
      />
      {/* gradient hairline */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          padding: 1,
          background:
            "linear-gradient(155deg, rgba(255,255,255,0.34) 0%, rgba(190,215,255,0.08) 38%, rgba(190,215,255,0.04) 70%, rgba(120,170,255,0.20) 100%)",
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          pointerEvents: "none",
        }}
      />
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
};
