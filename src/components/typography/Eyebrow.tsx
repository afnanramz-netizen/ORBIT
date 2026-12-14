import type { CSSProperties, FC, ReactNode } from "react";
import { color, type } from "../../styles/tokens";
import { Text } from "./Text";

/** Small mono label with a leading tick — section markers, data captions. */
export const Eyebrow: FC<{
  children: ReactNode;
  tone?: "silver" | "blue" | "amber" | "white";
  tick?: boolean;
  style?: CSSProperties;
}> = ({ children, tone = "silver", tick = true, style }) => {
  const c = { silver: color.silverMuted, blue: color.blue, amber: color.amber, white: color.white }[tone];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, ...style }}>
      {tick ? <div style={{ width: 18, height: 1, background: c, opacity: 0.8 }} /> : null}
      <Text t={type.label} color={c} upper>
        {children}
      </Text>
    </div>
  );
};
