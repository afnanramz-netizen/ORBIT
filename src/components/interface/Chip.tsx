import type { CSSProperties, FC, ReactNode } from "react";
import { color, line, radius, type } from "../../styles/tokens";
import { Text } from "../typography/Text";

type Tone = "neutral" | "blue" | "amber";

/** Pill label with optional status dot. */
export const Chip: FC<{ children: ReactNode; tone?: Tone; dot?: boolean; outline?: boolean; style?: CSSProperties }> = ({
  children,
  tone = "neutral",
  dot,
  outline = true,
  style,
}) => {
  const c = { neutral: color.silver, blue: color.blueBright, amber: color.amber }[tone];
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        height: 34,
        padding: "0 16px",
        borderRadius: radius.chip,
        border: outline ? `1px solid ${tone === "neutral" ? line.soft : "transparent"}` : "none",
        background: tone === "blue" ? "rgba(77,163,255,0.12)" : tone === "amber" ? "rgba(242,180,98,0.10)" : "rgba(190,215,255,0.04)",
        boxShadow: tone === "blue" ? "inset 0 0 0 1px rgba(77,163,255,0.28)" : tone === "amber" ? "inset 0 0 0 1px rgba(242,180,98,0.30)" : undefined,
        ...style,
      }}
    >
      {dot ? <div style={{ width: 6, height: 6, borderRadius: 6, background: c, boxShadow: `0 0 10px ${c}` }} /> : null}
      <Text t={type.labelS} color={c} upper>
        {children}
      </Text>
    </div>
  );
};

/** Honesty label — required on every screen that shows illustrative or simulated figures. */
export const SimulatedTag: FC<{ label?: string; style?: CSSProperties }> = ({ label = "Simulated data", style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 9, ...style }}>
    <div style={{ width: 7, height: 7, transform: "rotate(45deg)", border: `1px solid ${color.silverMuted}` }} />
    <Text t={type.labelS} color={color.silverMuted} upper>
      {label}
    </Text>
  </div>
);
