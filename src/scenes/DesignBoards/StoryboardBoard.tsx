import type { FC } from "react";
import { AbsoluteFill } from "remotion";
import { GlassPanel } from "../../components/interface/GlassPanel";
import { SpaceStage } from "../../components/three/SpaceStage";
import { Eyebrow } from "../../components/typography/Eyebrow";
import { Wordmark } from "../../components/typography/OrbitMark";
import { Text } from "../../components/typography/Text";
import { SCENES, TOTAL_SECONDS, type SceneId } from "../../data/storyboard";
import { Backdrop } from "../../styles/Backdrop";
import { color, ink, layout, line, type } from "../../styles/tokens";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Wireframe thumbnail for each scene — composition intent, not final imagery. */
const Sketch: FC<{ id: SceneId }> = ({ id }) => {
  const st = { fill: "none", stroke: "rgba(190,215,255,0.42)", strokeWidth: 1.2 } as const;
  const soft = "rgba(77,163,255,0.22)";
  const dots = [[14, 12], [40, 70], [96, 18], [128, 60], [70, 84], [30, 40], [118, 32], [58, 20]];
  return (
    <svg width={176} height={110} viewBox="0 0 176 110" style={{ borderRadius: 12, background: "linear-gradient(160deg,#0B1A3A,#02040A)", boxShadow: `inset 0 0 0 1px ${line.hair}`, flexShrink: 0 }}>
      <defs>
        <radialGradient id={`g-${id}`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#8FCBFF" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#1B5CC4" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#02040A" stopOpacity="0" />
        </radialGradient>
      </defs>
      {dots.map(([x, y], i) => <circle key={i} cx={x + 10} cy={y} r={i % 3 === 0 ? 1.3 : 0.8} fill="#C9D2DE" opacity={0.7} />)}
      {id === "opening" && (<g><ellipse cx={88} cy={55} rx={34} ry={11} transform="rotate(-22 88 55)" {...st} /><circle cx={88} cy={55} r={15} fill="#02040A" stroke="#F3F6FB" strokeWidth={1.4} /><circle cx={112} cy={64} r={2.6} fill={color.amber} /><line x1={30} x2={146} y1={92} y2={92} stroke="rgba(243,246,251,0.35)" strokeWidth={1} /></g>)}
      {id === "earth" && (<g><circle cx={110} cy={150} r={100} fill={`url(#g-${id})`} /><circle cx={110} cy={150} r={100} {...st} /><circle cx={34} cy={30} r={3} fill={color.amber} opacity={0.9} /></g>)}
      {id === "home" && (<g><circle cx={140} cy={104} r={56} fill={`url(#g-${id})`} /><rect x={52} y={10} width={72} height={10} rx={5} {...st} /><rect x={14} y={38} width={70} height={7} rx={2} fill="rgba(243,246,251,0.55)" /><rect x={14} y={50} width={46} height={7} rx={2} fill="rgba(143,203,255,0.55)" />{[0, 1, 2].map((i) => <rect key={i} x={14 + i * 40} y={80} width={34} height={22} rx={6} {...st} />)}</g>)}
      {id === "solar" && (<g><circle cx={16} cy={55} r={9} fill={color.amber} opacity={0.9} />{[24, 44, 66, 90, 118].map((rx, i) => <ellipse key={i} cx={16} cy={55} rx={rx} ry={rx * 0.38} {...st} opacity={0.8 - i * 0.1} />)}{[[56, 40], [80, 78], [112, 36], [130, 80], [158, 52]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2 + i * 0.7} fill="#8FCBFF" />)}</g>)}
      {id === "planets" && (<g>{[[28, 6], [66, 4], [112, 11], [152, 8]].map(([x, r], i) => (<g key={i}><circle cx={x} cy={55} r={r * 2.4} {...st} fill={i === 0 ? soft : "none"} />{i === 2 && <ellipse cx={x} cy={55} rx={r * 4.2} ry={r * 1.1} transform={`rotate(-18 ${x} 55)`} {...st} />}<line x1={x - 14} x2={x + 14} y1={96} y2={96} stroke="rgba(243,246,251,0.3)" /></g>))}</g>)}
      {id === "missions" && (<g>{[0, 1, 2].map((i) => (<g key={i}><rect x={12 + i * 55} y={16 + i * 6} width={48} height={70} rx={8} {...st} /><rect x={20 + i * 55} y={64 + i * 6} width={32} height={3} rx={2} fill="rgba(243,246,251,0.25)" /><rect x={20 + i * 55} y={64 + i * 6} width={14 + i * 8} height={3} rx={2} fill="#4DA3FF" /></g>))}<path d="M 28 40 l 14 -6 l 6 6 l -6 6 z" {...st} /></g>)}
      {id === "satellites" && (<g><circle cx={76} cy={56} r={36} fill={`url(#g-${id})`} /><circle cx={76} cy={56} r={36} {...st} /><ellipse cx={76} cy={56} rx={58} ry={18} transform="rotate(-28 76 56)" {...st} /><ellipse cx={76} cy={56} rx={44} ry={44} transform="rotate(35 76 56)" {...st} opacity={0.5} /><circle cx={124} cy={36} r={3} fill={color.amber} /><rect x={140} y={16} width={26} height={78} rx={6} {...st} /></g>)}
      {id === "discoveries" && (<g><ellipse cx={58} cy={48} rx={44} ry={28} fill="rgba(77,163,255,0.28)" /><ellipse cx={74} cy={56} rx={26} ry={16} fill="rgba(143,203,255,0.3)" /><ellipse cx={130} cy={70} rx={28} ry={9} transform="rotate(-24 130 70)" fill="rgba(201,210,222,0.4)" /><rect x={110} y={14} width={52} height={6} rx={2} fill="rgba(243,246,251,0.6)" /><rect x={110} y={26} width={36} height={6} rx={2} fill="rgba(143,203,255,0.6)" /></g>)}
      {id === "closing" && (<g><ellipse cx={88} cy={46} rx={26} ry={8} transform="rotate(-22 88 46)" {...st} /><circle cx={88} cy={46} r={11} fill="#02040A" stroke="#F3F6FB" strokeWidth={1.3} /><circle cx={106} cy={52} r={2} fill={color.amber} /><rect x={44} y={80} width={88} height={5} rx={2} fill="rgba(143,203,255,0.55)" /></g>)}
    </svg>
  );
};

export const StoryboardBoard: FC = () => {
  const colW = (1920 - layout.margin * 2 - 24 * 2) / 3; // 3 columns
  const timelineW = 1920 - layout.margin * 2;
  return (
    <AbsoluteFill>
      <Backdrop />
      <SpaceStage width={1920} height={1080} stars starSeed={33} />

      <div style={{ position: "absolute", left: layout.margin, top: 56, right: layout.margin, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Wordmark size={60} />
        <Eyebrow>Storyboard · {TOTAL_SECONDS} s · 60 fps · {TOTAL_SECONDS * 60} frames · 9 scenes</Eyebrow>
      </div>

      {/* Scene cards */}
      <div style={{ position: "absolute", left: layout.margin, top: 168, width: 1920 - layout.margin * 2, display: "grid", gridTemplateColumns: `repeat(3, ${colW}px)`, gap: 24 }}>
        {SCENES.map((sc) => (
          <GlassPanel key={sc.id} tone="deep" radius={22} padding={20} style={{ height: 232 }}>
            <div style={{ display: "flex", gap: 20 }}>
              <Sketch id={sc.id} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                  <Text t={{ ...type.dataL, size: 30 }} color={color.blue}>{String(sc.no).padStart(2, "0")}</Text>
                  <Text t={{ ...type.h3, size: 21 }}>{sc.name}</Text>
                </div>
                <Text t={type.labelS} color={color.silverMuted} upper style={{ marginTop: 6 }}>
                  {fmt(sc.start)} – {fmt(sc.start + sc.dur)} · {sc.dur}s
                </Text>
              </div>
            </div>
            <Text t={{ ...type.caption, size: 14 }} color={ink.secondary} style={{ marginTop: 14, height: 62 }}>{sc.brief}</Text>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <Text t={{ ...type.labelS, size: 10 }} color={ink.tertiary} upper>CAM</Text>
              <Text t={{ ...type.caption, size: 13 }} color={ink.tertiary}>{sc.camera}</Text>
            </div>
          </GlassPanel>
        ))}
      </div>

      <div style={{ position: "absolute", left: layout.margin, bottom: 34 }}>
        <Text t={type.labelS} color={ink.quiet} upper>Scene durations include their outgoing transition · wireframes show composition intent, not final imagery</Text>
      </div>

      {/* Timeline */}
      <div style={{ position: "absolute", left: layout.margin, top: 940, width: timelineW }}>
        <div style={{ position: "absolute", left: (78 / TOTAL_SECONDS) * timelineW, top: -26, transform: "translateX(-100%)", display: "flex", alignItems: "center", gap: 10, paddingRight: 8 }}>
          <Text t={type.labelS} color={color.amber} upper style={{ whiteSpace: "nowrap" }}>Tagline lands · 1:18</Text>
        </div>
        <div style={{ position: "absolute", left: (78 / TOTAL_SECONDS) * timelineW, top: -8, width: 1, height: 52, background: color.amber, boxShadow: `0 0 12px ${color.amberGlow}` }} />
        <div style={{ display: "flex", gap: 3, height: 34 }}>
          {SCENES.map((sc, i) => (
            <div
              key={sc.id}
              style={{
                width: (sc.dur / TOTAL_SECONDS) * (timelineW - 3 * 8),
                borderRadius: 8,
                background: `linear-gradient(90deg, rgba(27,92,196,${0.35 + (i % 2) * 0.15}), rgba(77,163,255,${0.35 + (i % 2) * 0.15}))`,
                boxShadow: `inset 0 0 0 1px ${line.soft}`,
                display: "flex",
                alignItems: "center",
                paddingLeft: 10,
                overflow: "hidden",
              }}
            >
              <Text t={type.labelS} color={color.white}>{String(sc.no).padStart(2, "0")}</Text>
            </div>
          ))}
        </div>
        <div style={{ position: "relative", height: 26, marginTop: 8 }}>
          {[0, 10, 20, 30, 40, 50, 60, 70, 82].map((t) => (
            <div key={t} style={{ position: "absolute", left: (t / TOTAL_SECONDS) * timelineW, top: 0, transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ width: 1, height: 6, background: line.firm }} />
              <Text t={type.labelS} color={ink.quiet}>{fmt(t)}</Text>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
