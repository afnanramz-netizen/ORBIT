import type { CSSProperties, FC } from "react";
import { layout, line } from "../../styles/tokens";

/**
 * Architectural hairlines — fine vertical rules with registration crosses.
 * Gives screens an editorial, instrument-panel structure without boxing content in.
 */
export const HairlineGrid: FC<{ columns?: number; width: number; height: number; opacity?: number; style?: CSSProperties }> = ({
  columns = 6,
  width,
  height,
  opacity = 1,
  style,
}) => {
  const inner = width - layout.margin * 2;
  const xs = Array.from({ length: columns - 1 }, (_, i) => layout.margin + (inner / columns) * (i + 1)); // interior rules only
  return (
    <svg
      width={width}
      height={height}
      style={{
        position: "absolute",
        inset: 0,
        opacity,
        pointerEvents: "none",
        WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 45%, transparent 85%)",
        maskImage: "linear-gradient(to bottom, #000 0%, #000 45%, transparent 85%)",
        ...style,
      }}
    >
      {xs.map((x, i) => (
        <g key={i}>
          <line x1={x} x2={x} y1={0} y2={height} stroke={line.hair} strokeWidth={1} />
          <path d={`M ${x - 6} 48 H ${x + 6} M ${x} 42 V 54`} stroke={line.firm} strokeWidth={1} />
          <path d={`M ${x - 6} ${height - 48} H ${x + 6} M ${x} ${height - 54} V ${height - 42}`} stroke={line.firm} strokeWidth={1} />
        </g>
      ))}
    </svg>
  );
};
