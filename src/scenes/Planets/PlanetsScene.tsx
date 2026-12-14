import type { CSSProperties, FC, ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { AppHeader } from "../../components/interface/AppHeader";
import { GlassPanel } from "../../components/interface/GlassPanel";
import { SkyDome } from "../../components/three/SkyDome";
import { SpaceStage } from "../../components/three/SpaceStage";
import { Stars } from "../../components/three/Stars";
import { Earth, Jupiter, Mars, Saturn } from "../../components/three/planets/TexturedPlanet";
import { Eyebrow } from "../../components/typography/Eyebrow";
import { SplitReveal } from "../../components/typography/SplitReveal";
import { Text } from "../../components/typography/Text";
import { cloudShift, earthSpin, type SceneProps } from "../../film/shared";
import { ease } from "../../motion/easing";
import { Backdrop } from "../../styles/Backdrop";
import { color, ink, layout, type } from "../../styles/tokens";

type Beat = {
  id: "earth" | "mars" | "saturn" | "jupiter";
  no: string;
  name: string;
  tag: string;
  side: "left" | "right"; // side the TEXT sits on (planet is opposite)
  stats: { label: string; value: string; unit?: string }[];
  sun: [number, number, number];
};

const BEATS: Beat[] = [
  {
    id: "earth", no: "01", name: "EARTH", tag: "The only world known to host life.", side: "left",
    stats: [{ label: "Diameter", value: "12,756", unit: "km" }, { label: "Surface gravity", value: "9.81", unit: "m/s²" }, { label: "Length of day", value: "24", unit: "h" }, { label: "Moons", value: "1" }],
    sun: [-0.82, 0.42, 0.42],
  },
  {
    id: "mars", no: "02", name: "MARS", tag: "A cold desert with a lost ocean.", side: "right",
    stats: [{ label: "Diameter", value: "6,779", unit: "km" }, { label: "Surface gravity", value: "3.7", unit: "m/s²" }, { label: "Length of day", value: "24 h 39", unit: "m" }, { label: "Moons", value: "2" }],
    sun: [0.82, 0.38, 0.5],
  },
  {
    id: "saturn", no: "03", name: "SATURN", tag: "Lord of the rings.", side: "left",
    stats: [{ label: "Diameter", value: "120,536", unit: "km" }, { label: "Surface gravity", value: "10.4", unit: "m/s²" }, { label: "Length of day", value: "≈ 10.6", unit: "h" }, { label: "Density", value: "0.69", unit: "g/cm³" }],
    sun: [-0.85, 0.5, 0.35],
  },
  {
    id: "jupiter", no: "04", name: "JUPITER", tag: "King of the planets.", side: "right",
    stats: [{ label: "Diameter", value: "142,984", unit: "km" }, { label: "Surface gravity", value: "24.8", unit: "m/s²" }, { label: "Length of day", value: "9 h 56", unit: "m" }, { label: "Mass", value: "318", unit: "× Earth" }],
    sun: [0.85, 0.35, 0.5],
  },
];

const BEAT_LEN = 3.75;
const COL_W = 560;
const colX = (side: Beat["side"]) => (side === "left" ? layout.margin : 1920 - layout.margin - COL_W);

/* ───────────── signature visuals (one per planet) ───────────── */

const VizFrame: FC<{ title: string; children: ReactNode; note?: string }> = ({ title, children, note }) => (
  <GlassPanel tone="deep" radius={22} padding={22} style={{ width: COL_W }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
      <Text t={type.labelS} color={color.silverMuted} upper>{title}</Text>
      {note ? <Text t={{ ...type.labelS, size: 10 }} color={ink.quiet} upper>{note}</Text> : null}
    </div>
    <div style={{ height: 16 }} />
    {children}
  </GlassPanel>
);

const AtmosphereViz: FC<{ p: number }> = ({ p }) => {
  const parts = [{ k: "N₂", v: 78.08, c: color.blue }, { k: "O₂", v: 20.95, c: color.blueBright }, { k: "Ar", v: 0.93, c: color.silver }, { k: "Other", v: 0.04, c: color.silverMuted }];
  return (
    <VizFrame title="Atmosphere · by volume" note="NASA fact sheet">
      <div style={{ position: "relative", height: 14, borderRadius: 14, overflow: "hidden", background: "rgba(190,215,255,0.08)" }}>
        <div style={{ display: "flex", height: "100%", width: `${p * 100}%`, overflow: "hidden" }}>
          {parts.map((s) => <div key={s.k} style={{ width: `${s.v}%`, background: s.c }} />)}
        </div>
      </div>
      <div style={{ display: "flex", gap: 26, marginTop: 14, opacity: p }}>
        {parts.slice(0, 3).map((s) => (
          <div key={s.k} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: 8, background: s.c }} />
            <Text t={type.labelS} color={ink.secondary}>{s.k}</Text>
            <Text t={{ ...type.h3, size: 20, weight: 400 }}>{s.v.toFixed(s.v < 1 ? 2 : 1)}%</Text>
          </div>
        ))}
      </div>
    </VizFrame>
  );
};

const TemperatureViz: FC<{ p: number }> = ({ p }) => {
  const lo = -153, hi = 20, mean = -65;
  const pos = (mean - lo) / (hi - lo);
  return (
    <VizFrame title="Surface temperature" note="range · mean">
      <div style={{ position: "relative", height: 14, borderRadius: 14, background: "linear-gradient(90deg,#1B5CC4 0%,#8FCBFF 38%,#F3F6FB 62%,#F2B462 100%)", clipPath: `inset(0 ${(1 - p) * 100}% 0 0 round 14px)` }} />
      <div style={{ position: "absolute", left: 22 + pos * (COL_W - 44), top: 34, width: 2, height: 30, background: color.white, opacity: p > 0.9 ? 1 : 0, boxShadow: "0 0 10px rgba(255,255,255,0.8)" }} />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, opacity: p }}>
        <Text t={{ ...type.h3, size: 20, weight: 400 }}>{lo} °C</Text>
        <Text t={{ ...type.h3, size: 20, weight: 400 }} color={color.amber}>mean {mean} °C</Text>
        <Text t={{ ...type.h3, size: 20, weight: 400 }}>+{hi} °C</Text>
      </div>
    </VizFrame>
  );
};

const RingsViz: FC<{ p: number }> = ({ p }) => {
  // distance from Saturn's centre in planet radii
  const R0 = 0, R1 = 2.4;
  const x = (r: number) => ((r - R0) / (R1 - R0)) * (COL_W - 44);
  const seg = (a: number, b: number, c: string, op = 1) => ({ left: x(a), width: x(b) - x(a), background: c, opacity: op });
  return (
    <VizFrame title="Ring system · Saturn radii from centre" note="schematic">
      <div style={{ position: "relative", height: 30, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>
        <div style={{ position: "absolute", top: 3, height: 24, borderRadius: "0 24px 24px 0", ...seg(0, 1, "linear-gradient(90deg, #8a7a5a, #e9d7a6)") }} />
        <div style={{ position: "absolute", top: 8, height: 14, ...seg(1.24, 1.53, "#8f8472", 0.65) }} />
        <div style={{ position: "absolute", top: 4, height: 22, ...seg(1.53, 1.95, "#e8d3a2", 0.95) }} />
        <div style={{ position: "absolute", top: 8, height: 14, ...seg(2.03, 2.27, "#bfae86", 0.8) }} />
      </div>
      <div style={{ position: "relative", height: 26, marginTop: 8, opacity: p }}>
        {[[1.38, "C"], [1.74, "B"], [1.99, "Cassini"], [2.15, "A"]].map(([r, l]) => (
          <Text key={String(l)} t={{ ...type.labelS, size: 10 }} color={l === "Cassini" ? color.amber : ink.secondary} upper style={{ position: "absolute", left: x(Number(r)) - (l === "Cassini" ? 0 : 4), top: l === "Cassini" ? 14 : 0, whiteSpace: "nowrap" }}>{l}</Text>
        ))}
      </div>
    </VizFrame>
  );
};

const GravityViz: FC<{ p: number }> = ({ p }) => {
  const rows = [{ k: "Earth", v: 9.81, c: color.blueBright }, { k: "Jupiter", v: 24.79, c: color.amber }];
  return (
    <VizFrame title="Surface gravity · m/s²" note="2.5 × Earth">
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {rows.map((r) => (
          <div key={r.k} style={{ display: "grid", gridTemplateColumns: "74px 1fr 64px", alignItems: "center", gap: 14 }}>
            <Text t={type.labelS} color={ink.secondary} upper>{r.k}</Text>
            <div style={{ height: 10, borderRadius: 10, background: "rgba(190,215,255,0.08)" }}>
              <div style={{ width: `${(r.v / 24.79) * 100 * p}%`, height: "100%", borderRadius: 10, background: r.c, boxShadow: `0 0 14px ${r.c}66` }} />
            </div>
            <Text t={{ ...type.h3, size: 20, weight: 400 }}>{(r.v * p).toFixed(2)}</Text>
          </div>
        ))}
      </div>
    </VizFrame>
  );
};

/* ───────────── one chapter of text ───────────── */

const BeatText: FC<{ beat: Beat; tb: number; index: number }> = ({ beat, tb, index }) => {
  const x0 = colX(beat.side);
  const dir = beat.side === "left" ? -1 : 1;
  const beatStart = 0.5 + index * BEAT_LEN; // scene-local seconds at which this chapter begins
  const out = index === BEATS.length - 1 ? 0 : ease.exit(Math.min(1, Math.max(0, (tb - 3.15) / 0.55)));
  const wrap: CSSProperties = {
    position: "absolute", left: x0, top: 0, width: COL_W,
    opacity: 1 - out,
    transform: `translateX(${out * 90 * dir}px)`,
    filter: out > 0.02 ? `blur(${out * 10}px)` : undefined,
  };
  const inP = (s: number, d = 0.8) => ease.cinematic(Math.min(1, Math.max(0, (tb - s) / d)));
  const rise = (s: number, d = 0.8): CSSProperties => ({ opacity: inP(s, d), transform: `translateY(${(1 - inP(s, d)) * 26}px)` });
  const vizP = ease.glide(Math.min(1, Math.max(0, (tb - 1.15) / 1.1)));
  return (
    <div style={wrap}>
      <div style={{ position: "absolute", top: 176, left: 0, ...rise(0.05) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Text t={{ ...type.dataL, size: 30 }} color={color.blue}>{beat.no}</Text>
          <Text t={type.labelS} color={ink.quiet} upper>/ 04</Text>
          <Eyebrow tone="silver">Planet</Eyebrow>
        </div>
      </div>
      <div style={{ position: "absolute", top: 214, left: 0 }}>
        <SplitReveal text={beat.name} t={{ ...type.displayXL, size: beat.id === "jupiter" ? 106 : 128, stretch: 120, track: "-0.03em" }} startSec={beatStart + 0.12} stagger={0.05} duration={0.9} />
      </div>
      <div style={{ position: "absolute", top: 372, left: 0, ...rise(0.55) }}>
        <Text t={{ ...type.editorialM, size: 46 }} color={color.blueBright} italic>{beat.tag}</Text>
      </div>
      <div style={{ position: "absolute", top: 468, left: 0, ...rise(0.8) }}>
        <GlassPanel tone="deep" radius={22} padding={24} style={{ width: COL_W }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", rowGap: 22, columnGap: 28 }}>
            {beat.stats.map((s, i) => (
              <div key={s.label} style={rise(0.9 + i * 0.09, 0.7)}>
                <Text t={type.labelS} color={color.silverMuted} upper>{s.label}</Text>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 6 }}>
                  <Text t={{ ...type.dataL, size: 40 }}>{s.value}</Text>
                  {s.unit ? <Text t={type.labelS} color={ink.tertiary} upper>{s.unit}</Text> : null}
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      </div>
      <div style={{ position: "absolute", top: 884, left: 0, ...rise(1.5) }}>
        <Text t={{ ...type.labelS, size: 10 }} color={ink.quiet} upper>Source · NASA planetary fact sheets, rounded</Text>
      </div>
      <div style={{ position: "absolute", top: 704, left: 0, ...rise(1.1) }}>
        {beat.id === "earth" ? <AtmosphereViz p={vizP} /> : beat.id === "mars" ? <TemperatureViz p={vizP} /> : beat.id === "saturn" ? <RingsViz p={vizP} /> : <GravityViz p={vizP} />}
      </div>
    </div>
  );
};

/** SCENE 4 · 35–50 s — four planet chapters, 3.75 s each, depth-based transitions. */
export const PlanetsScene: FC<SceneProps> = ({ offset }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const g = (offset + frame) / fps;
  const tl = t - 0.5; // since nominal start

  const beatIdx = Math.min(BEATS.length - 1, Math.max(0, Math.floor(tl / BEAT_LEN)));
  const camZ = 6 - 0.12 * ((tl % BEAT_LEN) / BEAT_LEN);

  const planetFor = (k: number) => {
    const beat = BEATS[k];
    const tb = tl - k * BEAT_LEN;
    if (tb < -0.5 || tb > BEAT_LEN + 0.8) return null;
    // the first chapter is already being revealed by the circular mask, so its planet arrives earlier
    const lead = k === 0 ? 0.55 : 0.35;
    const inP = ease.cinematic(Math.min(1, Math.max(0, (tb + lead) / 1.15)));
    const outP = k === BEATS.length - 1 ? 0 : ease.exit(Math.min(1, Math.max(0, (tb - 3.2) / 0.62)));
    const z = interpolate(inP, [0, 1], [-5.5, 0]) + outP * 4.6;
    const exposure = Math.min(1, inP * 1.15) * (1 - outP * outP);
    const spin = g * 0.06;
    const common = { exposure, sun: beat.sun };
    switch (beat.id) {
      case "earth": return <Earth key="earth" {...common} radius={1.62} position={[2.25, -0.1, z]} rotationY={earthSpin(g) - 0.6} cloudShift={cloudShift(g)} />;
      case "mars": return <Mars key="mars" {...common} radius={1.45} position={[-2.25, -0.05, z]} rotationY={0.6 + spin * 2} tilt={[0, 0.3]} />;
      case "saturn": return <Saturn key="saturn" {...common} radius={0.84} position={[2.05, -0.12, z]} rotationY={spin * 2} tilt={[0.52, -0.34]} />;
      default: return <Jupiter key="jupiter" {...common} radius={1.75} position={[-2.2, 0.0, z]} rotationY={1.1 + spin * 3} tilt={[0, 0.04]} />;
    }
  };

  return (
    <AbsoluteFill>
      <Backdrop bloom={false} />
      <SpaceStage width={width} height={height} time={g} cameraPosition={[0, 0, camZ]} stars={false}>
        <SkyDome gain={0.3} bandNormal={[0.3, 1, 0.1]} />
        <Stars time={g} seed={7} count={3600} radius={90} />
        <Stars time={g} seed={61} count={900} radius={38} size={1.5} />
        {BEATS.map((_, k) => planetFor(k))}
      </SpaceStage>

      <AppHeader active={2} />

      {BEATS.map((b, k) => {
        const tb = tl - k * BEAT_LEN;
        if (tb < -0.5 || tb > BEAT_LEN + 0.8) return null;
        return <BeatText key={b.id} beat={b} tb={tb} index={k} />;
      })}

      {/* chapter rail */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 976, display: "flex", justifyContent: "center", gap: 10, opacity: Math.min(1, Math.max(0, (t - 0.8) / 0.8)) }}>
        {BEATS.map((b, k) => {
          const on = k === beatIdx;
          const fill = on ? Math.min(1, Math.max(0, (tl - k * BEAT_LEN) / BEAT_LEN)) : k < beatIdx ? 1 : 0;
          return (
            <div key={b.id} style={{ width: 150, display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ height: 2, borderRadius: 2, background: "rgba(190,215,255,0.14)", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${fill * 100}%`, background: on ? color.blueBright : color.silverMuted, boxShadow: on ? "0 0 10px rgba(143,203,255,0.9)" : undefined }} />
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "baseline" }}>
                <Text t={{ ...type.labelS, size: 10 }} color={on ? color.blueBright : ink.quiet}>{b.no}</Text>
                <Text t={{ ...type.labelS }} color={on ? color.white : ink.quiet} upper>{b.name}</Text>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
