import type { CSSProperties, FC } from "react";
import { color, type } from "../../styles/tokens";
import { Text } from "../typography/Text";

/** Label + large light-weight figure + unit. The workhorse of every data panel. */
export const Stat: FC<{
  label: string;
  value: string;
  unit?: string;
  size?: "L" | "XL";
  accent?: boolean; // amber — use at most once per screen
  style?: CSSProperties;
}> = ({ label, value, unit, size = "L", accent, style }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10, ...style }}>
    <Text t={type.labelS} color={color.silverMuted} upper>
      {label}
    </Text>
    <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
      <Text t={size === "XL" ? type.dataXL : type.dataL} color={accent ? color.amber : color.white}>
        {value}
      </Text>
      {unit ? (
        <Text t={type.labelS} color={color.silverMuted} upper>
          {unit}
        </Text>
      ) : null}
    </div>
  </div>
);
