import { useMemo, type FC } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { AppHeader } from "../../components/interface/AppHeader";
import { LeaderLine, ProgressRail, ProgressRing } from "../../components/interface/charts";
import { Chip, SimulatedTag } from "../../components/interface/Chip";
import { GlassPanel } from "../../components/interface/GlassPanel";
import { SkyDome } from "../../components/three/SkyDome";
import { SpaceStage } from "../../components/three/SpaceStage";
import { ANCHORS, anchorWorld, Spacecraft } from "../../components/three/Spacecraft";
import { Stars } from "../../components/three/Stars";
import { Eyebrow } from "../../components/typography/Eyebrow";
import { SplitReveal } from "../../components/typography/SplitReveal";
import { Text } from "../../components/typography/Text";
import { MISSIONS, PROFILE } from "../../data/missions";
import type { SceneProps } from "../../film/shared";
import { ease } from "../../motion/easing";
import { float, p01, rise, slide } from "../../motion/reveal";
import { Backdrop } from "../../styles/Backdrop";
import { color, ink, layout, line, type } from "../../styles/tokens";
import { makeProjector } from "../../utils/projection";

const fmt = (s: number) => {
  const z = (n: number) => String(Math.floor(n)).padStart(2, "0");
  return { d: z(s / 86400), h: z((s % 86400) / 3600), m: z((s % 3600) / 60), s: z(s % 60) };
};

const Callout: FC<{ title: string; sub: string; x: number; y: number; align: "left" | "right"; p: number }> = ({ title, sub, x, y, align, p }) => (
  <div style={{ position: "absolute", left: align === "left" ? x : undefined, right: align === "right" ? 1920 - x : undefined, top: y, opacity: p, transform: `translateY(${(1 - p) * 10}px)`, textAlign: align }}>
    <GlassPanel tone="deep" radius={14} padding="12px 18px">
      <Text t={{ ...type.h3, size: 19, weight: 500 }}>{title}</Text>
      <Text t={{ ...type.labelS, size: 10 }} color={color.blueBright} upper style={{ marginTop: 4 }}>{sub}</Text>
    </GlassPanel>
  </div>
);

/** SCENE 5 · 50–62 s — mission discovery: spacecraft, mission cards, progress, upcoming launch. */
export const MissionsScene: FC<SceneProps> = ({ offset }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const g = (offset + frame) / fps;

  // turntable: a slow ±sweep keeps the callout anchors on the visible side
  const craft = {
    position: [0.0, -0.06, 0] as [number, number, number],
    scale: 0.425 * (0.9 + 0.1 * ease.cinematic(Math.min(1, Math.max(0, t / 1.4)))),
    yaw: 0.62 + 0.42 * Math.sin(g * 0.42) + (1 - ease.cinematic(Math.min(1, Math.max(0, t / 2.2)))) * 1.1,
    pitch: 0.3,
    roll: -0.1,
  };
  const project = useMemo(() => makeProjector({ position: [0, 0, 6], width, height }), [width, height]);
  const A = {
    antenna: project(anchorWorld(ANCHORS.antenna, craft)),
    array: project(anchorWorld(ANCHORS.array, craft)),
    engine: project(anchorWorld(ANCHORS.engine, craft)),
  };

  const remaining = 12 * 86400 + 4 * 3600 + 31 * 60 + 18 - (g - 50);
  const cd = fmt(remaining);

  const calloutP = (s: number) => p01(frame, s, 0.9);
  const profileP = p01(frame, 2.6, 4.0, ease.glide) * 0.2;

  return (
    <AbsoluteFill>
      <Backdrop bloom={false} />
      <SpaceStage width={width} height={height} time={g} cameraPosition={[0, 0, 6]} stars={false}>
        <SkyDome gain={0.3} bandNormal={[-0.4, 1, 0.2]} />
        <Stars time={g} seed={7} count={3600} radius={90} />
        <Stars time={g} seed={77} count={900} radius={38} size={1.5} />
        <Spacecraft {...craft} />
      </SpaceStage>
      {/* soft floor-glow behind the craft */}
      <div style={{ position: "absolute", left: 420, top: 220, width: 900, height: 700, background: "radial-gradient(closest-side, rgba(77,163,255,0.10), rgba(77,163,255,0))", pointerEvents: "none" }} />

      <AppHeader active={3} />

      {/* left — mission cards */}
      <div style={{ position: "absolute", left: layout.margin, top: 150 }}>
        <div style={rise(frame, 0.7)}><Eyebrow tone="blue">05 — Missions</Eyebrow></div>
        <div style={{ height: 14 }} />
        <SplitReveal text="Next stop," t={{ ...type.displayL, size: 52, stretch: 118 }} startSec={0.9} />
        <SplitReveal text="the outer planets." t={{ ...type.editorialXL, size: 58 }} color={color.blueBright} italic startSec={1.2} stagger={0.03} />
      </div>
      <div style={{ position: "absolute", left: layout.margin, top: 352, width: 372 }}>
        {MISSIONS.map((m, i) => {
          const on = i === 0;
          const c = m.tone === "amber" ? color.amber : m.tone === "blue" ? color.blueBright : color.silverMuted;
          const prog = m.progress * p01(frame, 1.5 + i * 0.2, 2.2, ease.glide);
          return (
            <div key={m.id} style={{ marginBottom: 16, ...slide(frame, 0.9 + i * 0.14, -1, 1.0, 50) }}>
              <GlassPanel tone={on ? "default" : "deep"} radius={22} padding={20} glow={on ? "blue" : "none"} style={{ opacity: on ? 1 : 0.72, transform: `translateY(${float(frame, i * 1.7, 2.5)}px)` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Text t={{ ...type.h3, size: 24 }}>{m.name}</Text>
                  <Chip tone={m.tone === "neutral" ? "neutral" : m.tone} dot>{m.phase}</Chip>
                </div>
                <Text t={type.caption} color={ink.tertiary} style={{ marginTop: 4 }}>{m.kind}</Text>
                <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ flex: 1 }}><ProgressRail value={prog} tone={c} /></div>
                  <Text t={type.labelS} color={on ? color.white : ink.secondary}>{Math.round(prog * 100)}%</Text>
                </div>
                <Text t={{ ...type.labelS, size: 10 }} color={ink.quiet} upper style={{ marginTop: 10 }}>{m.eta}</Text>
              </GlassPanel>
            </div>
          );
        })}
        <div style={rise(frame, 2.0)}><SimulatedTag label="Illustrative missions · not real programmes" /></div>
      </div>

      {/* craft callouts */}
      <LeaderLine from={[A.antenna.x, A.antenna.y]} elbow={[A.antenna.x + 70, A.antenna.y - 60]} to={[A.antenna.x + 210, A.antenna.y - 60]} progress={calloutP(2.4)} />
      <Callout title="High-gain antenna" sub="X-band · 2.9 m dish" x={A.antenna.x + 214} y={A.antenna.y - 92} align="left" p={calloutP(2.7)} />
      <LeaderLine from={[A.array.x, A.array.y]} elbow={[A.array.x + 40, A.array.y + 80]} to={[A.array.x + 40, A.array.y + 150]} progress={calloutP(4.2)} />
      <Callout title="Solar arrays" sub="6 panels · 24 m²" x={A.array.x + 40 + 120} y={A.array.y + 128} align="right" p={calloutP(4.5)} />
      <LeaderLine from={[A.engine.x, A.engine.y]} elbow={[A.engine.x - 60, A.engine.y + 56]} to={[A.engine.x - 190, A.engine.y + 56]} progress={calloutP(6.0)} />
      <Callout title="Main engine" sub="Bi-propellant · 450 N" x={A.engine.x - 188} y={A.engine.y + 28} align="right" p={calloutP(6.3)} />

      {/* right — upcoming launch */}
      <div style={{ position: "absolute", right: layout.margin, top: 150, width: 384, ...slide(frame, 1.1, 1, 1.1, 60) }}>
        <GlassPanel tone="deep" radius={26} padding={26} glow="amber">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Eyebrow tone="amber">Upcoming launch</Eyebrow>
            <Chip tone="amber" dot>Window open</Chip>
          </div>
          <Text t={{ ...type.h2, size: 36 }} style={{ marginTop: 16 }}>Meridian-1</Text>
          <Text t={type.caption} color={ink.tertiary}>Outer-planet orbiter · concept</Text>
          <div style={{ display: "flex", gap: 16, marginTop: 20, alignItems: "baseline" }}>
            <Text t={{ ...type.labelS }} color={color.amber} upper style={{ whiteSpace: "nowrap" }}>T −</Text>
            {[[cd.d, "d"], [cd.h, "h"], [cd.m, "m"], [cd.s, "s"]].map(([v, u]) => (
              <div key={u} style={{ display: "flex", alignItems: "baseline", gap: 3 }}>
                <Text t={{ ...type.dataXL, size: 46 }} color={color.amber} style={{ fontVariantNumeric: "tabular-nums" }}>{v}</Text>
                <Text t={type.labelS} color={ink.tertiary} upper>{u}</Text>
              </div>
            ))}
          </div>
          <div style={{ height: 1, background: line.hair, margin: "20px 0 4px" }} />
          {[["Vehicle", "Heavy-lift · concept"], ["Site", "Equatorial pad · illustrative"], ["Window", "04 h 20 m"]].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0" }}>
              <Text t={type.labelS} color={color.silverMuted} upper>{k}</Text>
              <Text t={{ ...type.caption, size: 15 }} color={ink.secondary}>{v}</Text>
            </div>
          ))}
        </GlassPanel>
      </div>
      <div style={{ position: "absolute", right: layout.margin, top: 576, width: 384, ...slide(frame, 1.4, 1, 1.1, 60) }}>
        <GlassPanel tone="deep" radius={26} padding={26}>
          <Eyebrow tone="blue">Mission profile</Eyebrow>
          <div style={{ position: "relative", marginTop: 20, paddingLeft: 26 }}>
            <div style={{ position: "absolute", left: 5, top: 8, bottom: 14, width: 1, background: line.soft }} />
            <div style={{ position: "absolute", left: 5, top: 8, height: `${profileP * 100 * 4.2}%`, maxHeight: "calc(100% - 22px)", width: 1, background: color.blueBright, boxShadow: "0 0 8px rgba(143,203,255,0.9)" }} />
            {PROFILE.map((s, i) => (
              <div key={s.label} style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "8px 0" }}>
                <div style={{ position: "absolute", left: -26, top: 14, width: 11, height: 11, borderRadius: 11, background: i === 0 ? color.amber : "#0B1A3A", boxShadow: i === 0 ? "0 0 14px rgba(242,180,98,0.9)" : `inset 0 0 0 1.5px ${line.firm}` }} />
                <Text t={{ ...type.h3, size: 18, weight: i === 0 ? 500 : 400 }} color={i === 0 ? color.white : ink.secondary}>{s.label}</Text>
                <Text t={type.labelS} color={i === 0 ? color.amber : ink.quiet}>{s.t}</Text>
              </div>
            ))}
          </div>
        </GlassPanel>
      </div>

      {/* bottom telemetry tiles */}
      <div style={{ position: "absolute", left: 520, top: 920, display: "flex", gap: 16, ...rise(frame, 3.0) }}>
        {[
          { l: "Systems checks", v: `${Math.round(62 * p01(frame, 3.2, 2.0))} / 80`, r: 0.775 * p01(frame, 3.2, 2.0) },
          { l: "Propellant loaded", v: `${Math.round(100 * p01(frame, 3.4, 2.0))} %`, r: p01(frame, 3.4, 2.0) },
          { l: "Link margin", v: "+4.2 dB", r: 0.7 * p01(frame, 3.6, 2.0) },
        ].map((x) => (
          <GlassPanel key={x.l} tone="deep" radius={18} padding="14px 18px" style={{ width: 268 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <ProgressRing value={x.r} size={46} stroke={4} tone={color.blue} />
              <div>
                <Text t={{ ...type.labelS, size: 10 }} color={color.silverMuted} upper>{x.l}</Text>
                <Text t={{ ...type.dataL, size: 26 }} style={{ marginTop: 2 }}>{x.v}</Text>
              </div>
            </div>
          </GlassPanel>
        ))}
        <div style={{ alignSelf: "center", marginLeft: 6 }}><SimulatedTag label="Illustrative data" /></div>
      </div>
    </AbsoluteFill>
  );
};
