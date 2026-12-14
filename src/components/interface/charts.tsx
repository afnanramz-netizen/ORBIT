import type { CSSProperties, FC, ReactNode } from "react";
import { color, ink, line, type } from "../../styles/tokens";
import { Text } from "../typography/Text";

/** Animated bar chart. `progress` 0→1 grows the bars with a left-to-right stagger. */
export const BarChart: FC<{
  values: number[];
  labels?: string[];
  progress: number;
  width: number;
  height: number;
  highlight?: number;
  gap?: number;
}> = ({ values, labels, progress, width, height, highlight, gap = 8 }) => {
  const max = Math.max(...values);
  const bw = (width - gap * (values.length - 1)) / values.length;
  return (
    <div style={{ width, height: height + (labels ? 22 : 0), position: "relative" }}>
      <svg width={width} height={height} style={{ overflow: "visible" }}>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={0} x2={width} y1={height * (1 - g)} y2={height * (1 - g)} stroke={line.hair} strokeDasharray="2 5" />
        ))}
        {values.map((v, i) => {
          const local = Math.min(1, Math.max(0, progress * (values.length + 3) - i * 0.9) / 3);
          const eased = 1 - Math.pow(1 - local, 3);
          const h = (v / max) * height * eased;
          const hi = i === highlight;
          return (
            <g key={i}>
              <rect x={i * (bw + gap)} y={height - h} width={bw} height={h} rx={3} fill={hi ? "url(#barHi)" : "url(#barBase)"} opacity={hi ? 1 : 0.85} />
              {hi ? <rect x={i * (bw + gap)} y={height - h} width={bw} height={2} fill={color.blueMist} /> : null}
            </g>
          );
        })}
        <defs>
          <linearGradient id="barBase" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4DA3FF" stopOpacity="0.55" />
            <stop offset="1" stopColor="#1B5CC4" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="barHi" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8FCBFF" />
            <stop offset="1" stopColor="#1B5CC4" stopOpacity="0.35" />
          </linearGradient>
        </defs>
      </svg>
      {labels ? (
        <div style={{ position: "absolute", left: 0, top: height + 8, width, display: "flex", justifyContent: "space-between" }}>
          {labels.map((l, i) => (
            <Text key={i} t={type.labelS} color={i === highlight ? color.white : ink.quiet}>
              {l}
            </Text>
          ))}
        </div>
      ) : null}
    </div>
  );
};

/** Smooth area/line chart that draws on. */
export const AreaChart: FC<{
  values: number[];
  progress: number;
  width: number;
  height: number;
  stroke?: string;
  min?: number;
  max?: number;
  marker?: boolean;
  id?: string;
}> = ({ values, progress, width, height, stroke = color.blueBright, min, max, marker = true, id = "area" }) => {
  const lo = min ?? Math.min(...values);
  const hi = max ?? Math.max(...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * width, height - ((v - lo) / (hi - lo || 1)) * (height - 8) - 4] as const);
  const d = pts.reduce((acc, [x, y], i, a) => {
    if (i === 0) return `M ${x} ${y}`;
    const [px, py] = a[i - 1];
    const cx = (px + x) / 2;
    return `${acc} C ${cx} ${py}, ${cx} ${y}, ${x} ${y}`;
  }, "");
  const upto = Math.min(values.length - 1, progress * (values.length - 1));
  const i0 = Math.floor(upto);
  const i1 = Math.min(values.length - 1, i0 + 1);
  const f = upto - i0;
  const mx = pts[i0][0] + (pts[i1][0] - pts[i0][0]) * f;
  const my = pts[i0][1] + (pts[i1][1] - pts[i0][1]) * f;
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={stroke} stopOpacity="0.32" />
          <stop offset="1" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-c`}>
          <rect x={0} y={-10} width={Math.max(0, mx)} height={height + 20} />
        </clipPath>
      </defs>
      {[0.33, 0.66].map((g) => (
        <line key={g} x1={0} x2={width} y1={height * g} y2={height * g} stroke={line.hair} strokeDasharray="2 5" />
      ))}
      <g clipPath={`url(#${id}-c)`}>
        <path d={`${d} L ${width} ${height} L 0 ${height} Z`} fill={`url(#${id}-f)`} />
        <path d={d} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" />
      </g>
      {marker ? (
        <g>
          <circle cx={mx} cy={my} r={9} fill={stroke} opacity={0.18} />
          <circle cx={mx} cy={my} r={3.5} fill={color.white} />
        </g>
      ) : null}
    </svg>
  );
};

/** Circular progress with centred content. */
export const ProgressRing: FC<{ value: number; size: number; stroke?: number; tone?: string; children?: ReactNode; style?: CSSProperties }> = ({
  value,
  size,
  stroke = 5,
  tone = color.blue,
  children,
  style,
}) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size, ...style }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(190,215,255,0.10)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))}
          style={{ filter: `drop-shadow(0 0 6px ${tone})` }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
};

/** Slim progress rail with glowing head. */
export const ProgressRail: FC<{ value: number; width?: number | string; tone?: string; height?: number }> = ({ value, width = "100%", tone = color.blue, height = 5 }) => (
  <div style={{ width, height, borderRadius: height, background: "rgba(190,215,255,0.10)", overflow: "visible", position: "relative", boxShadow: `inset 0 0 0 1px ${line.hair}` }}>
    <div
      style={{
        width: `${Math.min(1, Math.max(0, value)) * 100}%`,
        height: "100%",
        borderRadius: height,
        background: `linear-gradient(90deg, ${color.blueDeep}, ${tone === color.amber ? color.amber : color.blueBright})`,
        boxShadow: `0 0 14px ${tone === color.amber ? "rgba(242,180,98,0.7)" : "rgba(77,163,255,0.7)"}`,
      }}
    />
  </div>
);

/** Hex-corner targeting brackets — selection reticle. */
export const Reticle: FC<{ x: number; y: number; size: number; progress?: number; tone?: string }> = ({ x, y, size, progress = 1, tone = color.white }) => {
  const s = size * (1.6 - 0.6 * progress);
  const arm = s * 0.36;
  const a = progress;
  return (
    <svg width={s * 2 + 40} height={s * 2 + 40} style={{ position: "absolute", left: x - s - 20, top: y - s - 20, overflow: "visible", opacity: a, pointerEvents: "none" }}>
      <g transform={`translate(${s + 20} ${s + 20}) rotate(${(1 - progress) * 45})`} fill="none" stroke={tone} strokeWidth={1.6} strokeLinecap="round">
        {[0, 90, 180, 270].map((rot) => (
          <path key={rot} transform={`rotate(${rot})`} d={`M ${-s} ${-s + arm} V ${-s} H ${-s + arm}`} />
        ))}
      </g>
    </svg>
  );
};

/** Animated polyline leader from a point on the object to a panel edge. */
export const LeaderLine: FC<{ from: [number, number]; to: [number, number]; elbow?: [number, number]; progress: number; tone?: string }> = ({ from, to, elbow, progress, tone = color.silver }) => {
  const pts = elbow ? [from, elbow, to] : [from, to];
  const d = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`).join(" ");
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
      <path d={d} fill="none" stroke={tone} strokeOpacity={0.7} strokeWidth={1.2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />
      <circle cx={to[0]} cy={to[1]} r={3} fill={tone} opacity={progress > 0.98 ? 1 : 0} />
      <circle cx={from[0]} cy={from[1]} r={3} fill={color.white} opacity={progress > 0.02 ? 1 : 0} />
    </svg>
  );
};

/** Label–value row used in fact sheets. */
export const DataRow: FC<{ label: string; value: string; unit?: string; accent?: boolean }> = ({ label, value, unit, accent }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "11px 0", borderBottom: `1px solid ${line.hair}` }}>
    <Text t={type.labelS} color={color.silverMuted} upper>{label}</Text>
    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
      <Text t={{ ...type.h3, size: 22, weight: 400 }} color={accent ? color.amber : color.white}>{value}</Text>
      {unit ? <Text t={type.labelS} color={ink.tertiary} upper>{unit}</Text> : null}
    </div>
  </div>
);
