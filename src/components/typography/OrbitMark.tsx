import { useId, type CSSProperties, type FC } from "react";
import { color, font } from "../../styles/tokens";

/**
 * The ORBIT mark — a planet, a tilted orbit that passes behind it and in front of it,
 * and one amber point of light: the satellite (the only warm pixel in the logo).
 *
 *   draw      0→1  strokes the orbit and planet on
 *   satellite 0→1  position of the amber dot along the orbit (0 = left, 0.5 = right via front)
 */
const TILT = -22;
const RX = 43;
const RY = 15;
const CX = 50;
const CY = 50;

export const OrbitMark: FC<{
  size?: number;
  draw?: number;
  satellite?: number;
  stroke?: string;
  strokeWidth?: number;
  style?: CSSProperties;
}> = ({ size = 96, draw = 1, satellite = 0.62, stroke = color.white, strokeWidth = 3.4, style }) => {
  const theta = Math.PI + satellite * 2 * Math.PI; // start at left extreme, travel over the back first
  const ex = RX * Math.cos(theta);
  const ey = RY * Math.sin(theta); // ey > 0 → in front of planet
  const rad = (TILT * Math.PI) / 180;
  const sx = CX + ex * Math.cos(rad) - ey * Math.sin(rad);
  const sy = CY + ex * Math.sin(rad) + ey * Math.cos(rad);
  const inFront = ey >= 0;
  const dash = { strokeDasharray: 1, strokeDashoffset: 1 - draw } as const;
  const maskId = useId().replace(/:/g, "");
  const sat = (
    <g opacity={Math.min(1, draw * 3)}>
      <circle cx={sx} cy={sy} r={7} fill={color.amber} opacity={0.25} />
      <circle cx={sx} cy={sy} r={3.6} fill={color.amber} />
    </g>
  );
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ overflow: "visible", ...style }}>
      <defs>
        {/* the planet occludes the back half of the orbit — done with a mask so the disc stays transparent over any background */}
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-50" y="-50" width="200" height="200">
          <rect x="-50" y="-50" width="200" height="200" fill="white" />
          <circle cx={CX} cy={CY} r={19.8} fill="black" />
        </mask>
      </defs>
      <g transform={`rotate(${TILT} ${CX} ${CY})`} mask={`url(#${maskId})`}>
        {/* back half of orbit */}
        <path
          d={`M ${CX - RX} ${CY} A ${RX} ${RY} 0 0 1 ${CX + RX} ${CY}`}
          fill="none" stroke={stroke} strokeOpacity={0.5} strokeWidth={strokeWidth * 0.8}
          pathLength={1} {...dash}
        />
      </g>
      {!inFront && sat}
      <circle cx={CX} cy={CY} r={19} fill="none" stroke={stroke} strokeWidth={strokeWidth} pathLength={1} {...dash} />
      <g transform={`rotate(${TILT} ${CX} ${CY})`}>
        {/* front half of orbit */}
        <path
          d={`M ${CX - RX} ${CY} A ${RX} ${RY} 0 0 0 ${CX + RX} ${CY}`}
          fill="none" stroke={stroke} strokeWidth={strokeWidth}
          pathLength={1} {...dash}
        />
      </g>
      {inFront && sat}
    </svg>
  );
};

/** Mark + wide-tracked wordmark. `reveal` 0→1 fades the letters in with tracking collapse. */
export const Wordmark: FC<{
  size?: number; // cap height driver — mark size in px
  draw?: number;
  satellite?: number;
  reveal?: number;
  markOnly?: boolean;
}> = ({ size = 56, draw = 1, satellite = 0.62, reveal = 1, markOnly }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.42 }}>
    <OrbitMark size={size} draw={draw} satellite={satellite} />
    {markOnly ? null : (
      <div
        style={{
          fontFamily: font.display,
          fontSize: size * 0.5,
          fontWeight: 300,
          fontStretch: "125%",
          letterSpacing: `${0.62 - reveal * 0.18}em`,
          color: color.white,
          opacity: reveal,
          lineHeight: 1,
          paddingLeft: "0.1em",
        }}
      >
        ORBIT
      </div>
    )}
  </div>
);
