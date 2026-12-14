import type { CSSProperties, FC, ReactNode } from "react";
import { color, line, radius, shadow, type } from "../../styles/tokens";
import { Text } from "../typography/Text";
import { ArrowUpRight } from "./icons";

/** Pill button. `primary` = soft-white fill, `ghost` = outlined glass. */
export const Button: FC<{ children: ReactNode; variant?: "primary" | "ghost"; icon?: ReactNode; style?: CSSProperties }> = ({
  children,
  variant = "primary",
  icon,
  style,
}) => {
  const primary = variant === "primary";
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 16,
        height: 60,
        padding: "0 30px",
        borderRadius: radius.chip,
        background: primary ? color.white : "rgba(190,215,255,0.05)",
        border: primary ? "none" : `1px solid ${line.firm}`,
        boxShadow: primary ? `0 14px 40px -12px rgba(143,203,255,0.55), ${shadow.inset}` : undefined,
        backdropFilter: primary ? undefined : "blur(18px)",
        ...style,
      }}
    >
      <Text t={type.label} color={primary ? color.space : color.white} upper>
        {children}
      </Text>
      {icon ?? <ArrowUpRight size={18} stroke={primary ? color.space : color.white} />}
    </div>
  );
};
