import type { CSSProperties, FC } from "react";
import { color, line, radius, type } from "../../styles/tokens";
import { Text } from "../typography/Text";
import { GlassPanel } from "./GlassPanel";

/** Floating glass navigation capsule. */
export const NavPill: FC<{ items: string[]; active: number; style?: CSSProperties }> = ({ items, active, style }) => (
  <GlassPanel tone="deep" radius={radius.chip} padding={8} style={style}>
    <div style={{ display: "flex", gap: 4 }}>
      {items.map((it, i) => (
        <div
          key={it}
          style={{
            padding: "0 26px",
            height: 44,
            display: "flex",
            alignItems: "center",
            borderRadius: radius.chip,
            background: i === active ? "rgba(190,215,255,0.10)" : "transparent",
            boxShadow: i === active ? `inset 0 0 0 1px ${line.soft}` : undefined,
          }}
        >
          <Text t={type.label} color={i === active ? color.white : color.silverMuted} upper>
            {it}
          </Text>
        </div>
      ))}
    </div>
  </GlassPanel>
);
