import { useMemo, type FC } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { AppHeader } from "../../components/interface/AppHeader";
import { DataRow, LeaderLine, Reticle } from "../../components/interface/charts";
import { Chip, SimulatedTag } from "../../components/interface/Chip";
import { GlassPanel } from "../../components/interface/GlassPanel";
import { OrbitLine } from "../../components/three/OrbitLine";
import { SkyDome } from "../../components/three/SkyDome";
import { SpaceStage } from "../../components/three/SpaceStage";
import { Stars } from "../../components/three/Stars";
import { Sun } from "../../components/three/Sun";
import { Earth, Jupiter, Mars, Mercury, Neptune, Saturn, Uranus, Venus } from "../../components/three/planets/TexturedPlanet";
import { Eyebrow } from "../../components/typography/Eyebrow";
import { SplitReveal } from "../../components/typography/SplitReveal";
import { Text } from "../../components/typography/Text";
import { PLANETS, planet, planetPosition, type PlanetFacts, type PlanetId } from "../../data/planets";
import type { SceneProps } from "../../film/shared";
import { ease } from "../../motion/easing";
import { p01, rise } from "../../motion/reveal";
import { Backdrop } from "../../styles/Backdrop";
import { color, ink, layout, line, type } from "../../styles/tokens";
import { makeProjector, pxPerUnit } from "../../utils/projection";

type V3 = [number, number, number];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rotY = (a: V3, r: number): V3 => [a[0] * Math.cos(r) + a[2] * Math.sin(r), a[1], -a[0] * Math.sin(r) + a[2] * Math.cos(r)];

/** Selection beats, in seconds since the scene's NOMINAL start (local t − 0.5). Ends on Earth → circle-reveal into Planets. */
const SEL: { id: PlanetId; moveStart: number; arrive: number }[] = [
  { id: "jupiter", moveStart: 3.6, arrive: 5.2 },
  { id: "saturn", moveStart: 7.0, arrive: 8.4 },
  { id: "mars", moveStart: 9.6, arrive: 11.2 },
  { id: "earth", moveStart: 12.4, arrive: 13.6 },
];
const NEXT_MOVE = (k: number) => (k + 1 < SEL.length ? SEL[k + 1].moveStart : 99);

const OVERVIEW = { pos: [0, 14.8, 19.6] as V3, look: [0, 0, 0] as V3 };
const START = { pos: [2.9, 1.2, 4.6] as V3, look: [1.1, 0, 0.5] as V3 };

const focusDistance = (p: PlanetFacts) => 10.5 * p.bodyR + 0.8 + (p.id === "saturn" ? 0.9 : 0);

const focusPose = (p: PlanetFacts, g: number, orbitDrift: number) => {
  const P = planetPosition(p, g);
  const s = norm(mul(P, -1));
  const up: V3 = [0, 1, 0];
  const perp = norm(cross(up, s));
  const inner = p.au < 2;
  // inner worlds: Sun behind the lens (fully lit, Sun out of frame). Outer worlds: raking light from the left.
  const w = inner ? { s: 0.95, up: 0.3, perp: 0.34 } : { s: 0.45, up: p.id === "saturn" ? 0.62 : 0.3, perp: 0.75 };
  const u = rotY(norm(add(add(mul(s, w.s), mul(up, w.up)), mul(perp, w.perp))), orbitDrift);
  return { pos: add(P, mul(u, focusDistance(p))), look: P };
};

const PlanetBody: FC<{ p: PlanetFacts; g: number; scale: number; cam: V3; exposure: number }> = ({ p, g, scale, cam, exposure }) => {
  const pos = planetPosition(p, g);
  // one Sun at the origin, plus a soft camera-side wrap so planets nearest the lens never fall to pure night
  const sun = norm(add(mul(norm(mul(pos, -1)), 0.78), mul(norm(sub(cam, pos)), 0.42)));
  const common = { radius: p.bodyR * scale, position: pos, sun, exposure, rotationY: g * (0.5 + p.no * 0.07) };
  switch (p.id) {
    case "mercury": return <Mercury {...common} />;
    case "venus": return <Venus {...common} />;
    case "earth": return <Earth {...common} cloudShift={g * 0.004} nightAmt={1.0} />;
    case "mars": return <Mars {...common} />;
    case "jupiter": return <Jupiter {...common} />;
    case "saturn": return <Saturn {...common} tilt={[0, 0.12]} />;
    case "uranus": return <Uranus {...common} />;
    default: return <Neptune {...common} />;
  }
};

/** SCENE 3 · 20–35 s — immersive solar system: real orbits-in-motion, planet selection, fly-to camera. */
export const SolarScene: FC<SceneProps> = ({ offset }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const g = (offset + frame) / fps; // global seconds drive orbital motion
  const tl = t - 0.5; // seconds since nominal scene start

  // ── camera ───────────────────────────────────────────────────────────
  const pose = useMemo(() => {
    const drift = (k: number) => 0.07 * Math.max(0, tl - SEL[k].arrive);
    let pos: V3, look: V3;
    if (tl < SEL[0].moveStart) {
      const e = ease.glide(Math.min(1, Math.max(0, (tl + 0.5) / 4.1)));
      const ovPos = rotY(OVERVIEW.pos, tl * 0.012);
      pos = lerp3(START.pos, ovPos, e);
      look = lerp3(START.look, OVERVIEW.look, e);
    } else {
      let k = SEL.length - 1;
      for (let i = 0; i < SEL.length; i++) if (tl < NEXT_MOVE(i)) { k = i; break; }
      const cur = SEL[k];
      if (tl < cur.arrive) {
        const e = ease.glide((tl - cur.moveStart) / (cur.arrive - cur.moveStart));
        const B = focusPose(planet(cur.id), g, 0);
        if (k === 0) {
          const ovPos = rotY(OVERVIEW.pos, tl * 0.012);
          pos = lerp3(ovPos, B.pos, e);
          look = lerp3(OVERVIEW.look, B.look, e);
        } else {
          const A = focusPose(planet(SEL[k - 1].id), g, drift(k - 1));
          pos = lerp3(A.pos, B.pos, e);
          look = lerp3(A.look, B.look, e);
          // arc outward mid-flight so the camera sweeps rather than slides
          const out = norm(sub(pos, look));
          pos = add(pos, mul(out, Math.sin(Math.PI * e) * 3.2));
        }
      } else {
        const F = focusPose(planet(cur.id), g, drift(k));
        pos = F.pos;
        look = F.look;
      }
    }
    return { pos, look };
  }, [tl, g]);

  const project = useMemo(() => makeProjector({ position: pose.pos, lookAt: pose.look, width, height }), [pose, width, height]);

  // ── selection state ───────────────────────────────────────────────────
  let activeK = -1;
  SEL.forEach((s, k) => { if (tl >= s.moveStart + 0.15) activeK = k; });
  const activeId = activeK >= 0 ? SEL[activeK].id : null;
  const overviewness = tl < SEL[0].moveStart ? 1 : 1 - ease.glide(Math.min(1, (tl - SEL[0].moveStart) / 1.4));
  const labelAlpha = Math.min(p01(frame, 2.0, 0.9, ease.linear), 1) * overviewness;

  const planetPx = (p: PlanetFacts) => {
    const P = planetPosition(p, g);
    const sp = project(P);
    const dist = len(sub(P, pose.pos));
    return { sp, r: p.bodyR * pxPerUnit(dist) * (p.id === "saturn" ? 1.0 : 1) };
  };

  // ── ruler (log distance from Sun) ───────────────────────────────────
  const rulerX = (au: number) => 300 + ((Math.log10(au) - Math.log10(0.3)) / (Math.log10(34) - Math.log10(0.3))) * 1320;

  return (
    <AbsoluteFill>
      <Backdrop bloom={false} />
      <SpaceStage width={width} height={height} time={g} cameraPosition={pose.pos} lookAt={pose.look} stars={false}>
        <SkyDome gain={0.26} bandNormal={[0.1, 1, 0.3]} />
        <Stars time={g} seed={7} count={3600} radius={90} />
        <Stars time={g} seed={44} count={900} radius={38} size={1.5} />
        <Sun radius={0.55} time={g} glow={1} />
        {PLANETS.map((p, i) => {
          const draw = p01(frame, 0.2 + i * 0.12, 2.0, ease.glide);
          const isActive = p.id === activeId;
          // focus mode: de-emphasise everything that is not the selected world (smaller + dimmer, like depth of field)
          const emphasis = isActive ? 1 : 0.5 + 0.5 * overviewness;
          const dim = isActive ? 1 : 0.22 + 0.78 * overviewness;
          return (
            <group key={p.id}>
              <OrbitLine radius={p.orbitR} progress={draw} color={isActive ? "#8FCBFF" : "#7FB4E8"} opacity={isActive ? 0.6 + 0.25 * overviewness : 0.07 + 0.19 * overviewness} width={isActive ? 1.9 : 1.2} />
              <PlanetBody p={p} g={g} cam={pose.pos} exposure={dim} scale={emphasis * ease.cinematic(Math.min(1, Math.max(0, (t - 0.3 - i * 0.14) / 1.0)))} />
            </group>
          );
        })}
      </SpaceStage>

      <AppHeader active={1} opacity={Math.min(1, p01(frame, 0.2, 0.8, ease.linear))} />

      {/* title */}
      <div style={{ position: "absolute", left: layout.margin, top: 150, opacity: 1 - 0.55 * (1 - overviewness) }}>
        <div style={rise(frame, 0.8)}><Eyebrow tone="blue">03 — Solar system</Eyebrow></div>
        <div style={{ height: 14 }} />
        <SplitReveal text="Eight worlds." t={{ ...type.displayL, size: 60, stretch: 118 }} startSec={1.0} />
        <SplitReveal text="One star." t={{ ...type.editorialXL, size: 64 }} color={color.blueBright} italic startSec={1.35} stagger={0.04} />
      </div>
      <div style={{ position: "absolute", right: layout.margin, top: 130, ...rise(frame, 1.6) }}>
        <SimulatedTag label="Orbits not to scale · time accelerated" />
      </div>

      {/* planet labels in overview */}
      {PLANETS.map((p) => {
        const { sp } = planetPx(p);
        if (!sp.visible || labelAlpha < 0.02) return null;
        return (
          <div key={p.id} style={{ position: "absolute", left: sp.x + 14, top: sp.y - 26, opacity: labelAlpha }}>
            <Text t={type.labelS} color={ink.secondary} upper>{p.name}</Text>
          </div>
        );
      })}
      {(() => {
        const sun = project([0, 0, 0]);
        return <div style={{ position: "absolute", left: sun.x + 28, top: sun.y - 34, opacity: labelAlpha }}><Text t={type.labelS} color={color.amber} upper>Sun</Text></div>;
      })()}

      {/* left rail — planet index */}
      <div style={{ position: "absolute", left: layout.margin, top: 372, width: 250, opacity: p01(frame, 2.4, 0.9, ease.linear) }}>
        <Text t={type.labelS} color={ink.quiet} upper style={{ marginBottom: 14 }}>Planet index</Text>
        {PLANETS.map((p) => {
          const on = p.id === activeId;
          return (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 14, height: 46, paddingLeft: 14, marginLeft: -14, borderRadius: 12, background: on ? "rgba(190,215,255,0.09)" : "transparent", boxShadow: on ? `inset 0 0 0 1px ${line.soft}` : undefined, position: "relative" }}>
              {on ? <div style={{ position: "absolute", left: 0, top: 10, bottom: 10, width: 2, borderRadius: 2, background: color.blueBright, boxShadow: "0 0 10px rgba(77,163,255,0.9)" }} /> : null}
              <Text t={type.labelS} color={on ? color.blueBright : ink.quiet}>{String(p.no).padStart(2, "0")}</Text>
              <Text t={{ ...type.h3, size: 20, weight: on ? 500 : 400 }} color={on ? color.white : ink.tertiary}>{p.name}</Text>
              <Text t={{ ...type.labelS, size: 10 }} color={ink.quiet} style={{ marginLeft: "auto", paddingRight: 12 }}>{p.au} AU</Text>
            </div>
          );
        })}
      </div>

      {/* reticle + leader + info panels */}
      {SEL.map((s, k) => {
        const p = planet(s.id);
        const inP = p01(frame, s.arrive - 0.5 + 0.5, 0.9);
        const outP = 1 - p01(frame, NEXT_MOVE(k) + 0.5, 0.45, ease.linear);
        const vis = Math.min(inP, outP);
        if (vis <= 0.001) return null;
        const { sp, r } = planetPx(p);
        const panelX = 1440;
        const panelY = 250;
        return (
          <div key={s.id} style={{ position: "absolute", inset: 0, opacity: vis }}>
            <Reticle x={sp.x} y={sp.y} size={Math.max(34, r + 26)} progress={Math.min(1, inP * 1.4)} />
            <LeaderLine from={[sp.x + Math.max(34, r + 26) * 0.7, sp.y - Math.max(34, r + 26) * 0.7]} elbow={[sp.x + Math.max(34, r + 26) * 0.7 + 90, sp.y - Math.max(34, r + 26) * 0.7 - 40]} to={[panelX - 6, panelY + 40]} progress={Math.min(1, Math.max(0, (inP - 0.2) / 0.8))} />
            <div style={{ position: "absolute", left: panelX, top: panelY, width: 384 }}>
              <GlassPanel tone="deep" radius={26} padding={28}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Eyebrow tone="blue" style={{ whiteSpace: "nowrap" }}>Selected</Eyebrow>
                  <Chip tone="blue" dot style={{ whiteSpace: "nowrap" }}>{p.kind}</Chip>
                </div>
                <Text t={{ ...type.displayM, size: 62, stretch: 118 }} style={{ marginTop: 18 }}>{p.name}</Text>
                <div style={{ height: 10 }} />
                <DataRow label="Distance from Sun" value={p.au.toFixed(p.au < 10 ? 2 : 1)} unit="AU" />
                <DataRow label="Mean distance" value={p.distanceKm} />
                <DataRow label="Orbital period" value={p.period} />
                <DataRow label="Diameter" value={p.diameter} />
                <DataRow label="Length of day" value={p.day} accent />
              </GlassPanel>
            </div>
          </div>
        );
      })}

      {/* log-scale distance ruler */}
      <div style={{ position: "absolute", left: 0, top: 960, width, height: 90, opacity: p01(frame, 2.8, 0.9, ease.linear) }}>
        <div style={{ position: "absolute", left: 300, top: 24, width: 1320, height: 1, background: line.firm }} />
        {[0.3, 1, 3, 10, 30].map((au) => (
          <div key={au} style={{ position: "absolute", left: rulerX(au), top: 18, display: "flex", flexDirection: "column", alignItems: "center", transform: "translateX(-50%)" }}>
            <div style={{ width: 1, height: 13, background: line.firm }} />
            <Text t={{ ...type.labelS, size: 10 }} color={ink.quiet} style={{ marginTop: 8 }}>{au} AU</Text>
          </div>
        ))}
        {PLANETS.map((p) => {
          const on = p.id === activeId;
          return (
            <div key={p.id} style={{ position: "absolute", left: rulerX(p.au), top: 24, transform: "translate(-50%, -50%)" }}>
              <div style={{ width: on ? 13 : 7, height: on ? 13 : 7, borderRadius: 13, background: on ? color.white : color.blueBright, boxShadow: on ? "0 0 16px rgba(143,203,255,0.95)" : "none", opacity: on ? 1 : 0.7 }} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 300, top: -14 }}><Text t={type.labelS} color={ink.quiet} upper>Distance from Sun · log scale</Text></div>
      </div>
    </AbsoluteFill>
  );
};
