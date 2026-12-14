import { useMemo, type FC } from "react";
import * as THREE from "three";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AppHeader } from "../../components/interface/AppHeader";
import { AreaChart, DataRow, ProgressRing, Reticle } from "../../components/interface/charts";
import { Chip, SimulatedTag } from "../../components/interface/Chip";
import { GlassPanel } from "../../components/interface/GlassPanel";
import { OrbitLine } from "../../components/three/OrbitLine";
import { Constellation, Footprint, GroundTrack, selectedPosition } from "../../components/three/Satellites";
import { SkyDome } from "../../components/three/SkyDome";
import { SpaceStage } from "../../components/three/SpaceStage";
import { Stars } from "../../components/three/Stars";
import { Glow } from "../../components/three/Sun";
import { Earth } from "../../components/three/planets/TexturedPlanet";
import { Eyebrow } from "../../components/typography/Eyebrow";
import { SplitReveal } from "../../components/typography/SplitReveal";
import { Text } from "../../components/typography/Text";
import { fmtPeriod, orbitStats, SATS, SHELLS } from "../../data/satellites";
import { earthSpin, type SceneProps } from "../../film/shared";
import { ease } from "../../motion/easing";
import { p01, rise, slide } from "../../motion/reveal";
import { Backdrop } from "../../styles/Backdrop";
import { color, ink, layout, line, type } from "../../styles/tokens";
import { makeProjector } from "../../utils/projection";

const R = 1.12; // globe radius in world units
const GLOBE_POS: [number, number, number] = [-0.1, -0.06, 0];
const SUN: [number, number, number] = [-0.95, 0.28, -0.3];
const SWARM = SHELLS.reduce((a, s) => a + s.n, 0);

/** selection windows in seconds since nominal start */
const SEL = [
  { k: 0, from: 0.4, to: 3.2 },
  { k: 1, from: 3.2, to: 5.9 },
  { k: 2, from: 5.9, to: 8.5 },
  { k: 3, from: 8.5, to: 12 },
];

const MAP_W = 392;
const MAP_H = 172;

/** SCENE 6 · 62–73 s — satellite tracking over a night-side Earth (SIMULATED). */
export const SatellitesScene: FC<SceneProps> = ({ offset }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const g = (offset + frame) / fps;
  const tl = t - 0.5;
  const simT = g; // drives all orbital motion

  const camPos: [number, number, number] = [0.45 * Math.sin(g * 0.11), 0.62, 6.3];
  const project = useMemo(() => makeProjector({ position: camPos, width, height }), [camPos[0], width, height]); // eslint-disable-line react-hooks/exhaustive-deps

  const selK = SEL.find((s) => tl >= s.from && tl < s.to)?.k ?? 0;
  const sel = SATS[selK];
  const selStart = SEL[selK].from;
  const swap = p01(frame, selStart + 0.5, 0.7); // 0.5 s offset: scene-local seconds = tl + 0.5

  const globeIn = p01(frame, 0.1, 1.8, ease.cinematic);
  const swarmIn = p01(frame, 0.8, 1.6, ease.linear);

  // screen positions of the tracked satellites
  const screen = SATS.map((s) => {
    const w = selectedPosition(s, simT, R);
    const p = project([w.x + GLOBE_POS[0], w.y + GLOBE_POS[1], w.z + GLOBE_POS[2]]);
    return { w, p };
  });
  const selW = screen[selK].w;
  const selWorld = selW.clone();

  const stats = orbitStats(sel.altKm, sel.incDeg);

  // altitude series (simulated small oscillation)
  const altSeries = useMemo(() => Array.from({ length: 40 }, (_, i) => sel.altKm + Math.sin(i * 0.45 + selK) * Math.max(1.5, sel.altKm * 0.004) + Math.sin(i * 1.3) * 0.4), [selK, sel.altKm]);

  // ground track on the mini-map
  const mapPath = useMemo(() => {
    const rev = (stats.periodMin / 1436) * Math.PI * 2; // Earth turns this much per orbit
    const u0 = sel.phase + (simT / sel.sim) * Math.PI * 2;
    const segs: string[] = [];
    let cur = "";
    let prevLon: number | null = null;
    const N = 220;
    for (let i = 0; i <= N; i++) {
      const u = u0 - (i / N) * Math.PI * 2 * 1.0;
      const inc = (sel.incDeg * Math.PI) / 180;
      const lat = Math.asin(Math.sin(inc) * Math.sin(u));
      let lon = Math.atan2(Math.cos(inc) * Math.sin(u), Math.cos(u)) - (u / (Math.PI * 2)) * rev + sel.raan;
      lon = ((lon + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      const x = ((lon + Math.PI) / (Math.PI * 2)) * MAP_W;
      const y = (0.5 - lat / Math.PI) * MAP_H;
      if (prevLon !== null && Math.abs(lon - prevLon) > Math.PI) { segs.push(cur); cur = ""; }
      cur += `${cur ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)} `;
      prevLon = lon;
    }
    segs.push(cur);
    const inc = (sel.incDeg * Math.PI) / 180;
    const lat = Math.asin(Math.sin(inc) * Math.sin(u0));
    let lon = Math.atan2(Math.cos(inc) * Math.sin(u0), Math.cos(u0)) - (u0 / (Math.PI * 2)) * rev + sel.raan;
    lon = ((lon + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return { d: segs, dot: [((lon + Math.PI) / (Math.PI * 2)) * MAP_W, (0.5 - lat / Math.PI) * MAP_H] as const, lat: (lat * 180) / Math.PI, lon: (lon * 180) / Math.PI };
  }, [simT, selK]); // eslint-disable-line react-hooks/exhaustive-deps

  const clock = (() => {
    const s = 14 * 3600 + 32 * 60 + 7 + (g - 62) * 120; // ×120 simulated clock
    const z = (n: number) => String(Math.floor(n)).padStart(2, "0");
    return `${z((s / 3600) % 24)}:${z((s / 60) % 60)}:${z(s % 60)}`;
  })();

  return (
    <AbsoluteFill>
      <Backdrop bloom={false} />
      <SpaceStage width={width} height={height} time={g} cameraPosition={camPos} stars={false}>
        <SkyDome gain={0.3} bandNormal={[0.5, 0.8, -0.3]} />
        <Stars time={g} seed={7} count={3600} radius={90} />
        <Stars time={g} seed={5} count={900} radius={38} size={1.5} />
        <group position={GLOBE_POS}>
          <Earth radius={R} position={[0, 0, 0]} rotationY={earthSpin(g) + 0.9} cloudShift={g * 0.004} sun={SUN} nightAmt={1.9} exposure={globeIn} />
          {SATS.map((s, i) => (
            <group key={s.id} rotation={new THREE.Euler((s.incDeg * Math.PI) / 180, s.raan, 0, "YXZ")}>
              <OrbitLine radius={s.rScene * R} progress={p01(frame, 0.6 + i * 0.25, 2.0, ease.glide)} color={i === selK ? "#BFE3FF" : "#7FB4E8"} opacity={i === selK ? 0.9 : 0.28} width={i === selK ? 1.8 : 1.1} />
            </group>
          ))}
          <Constellation time={simT} R={R} alpha={swarmIn} />
          {SATS.map((s, i) => {
            const w = selectedPosition(s, simT, R);
            return <Glow key={s.id} position={[w.x, w.y, w.z]} size={i === selK ? 0.34 : 0.2} opacity={swarmIn * (i === selK ? 1 : 0.7)} color={i === selK ? "#ffffff" : "#9fd0ff"} />;
          })}
          <Footprint sat={selWorld} R={R} angle={0.2 + 0.16 * (sel.altKm / 36000) ** 0.4} opacity={swap} />
          <GroundTrack s={sel} time={simT} R={R} opacity={swap} />
        </group>
      </SpaceStage>

      <AppHeader active={4} />

      {/* title */}
      <div style={{ position: "absolute", left: layout.margin, top: 150 }}>
        <div style={rise(frame, 0.8)}><Eyebrow tone="blue">06 — Tracking</Eyebrow></div>
        <div style={{ height: 14 }} />
        <SplitReveal text="Every orbit," t={{ ...type.displayL, size: 52, stretch: 118 }} startSec={1.0} />
        <SplitReveal text="in real time." t={{ ...type.editorialXL, size: 58 }} color={color.blueBright} italic startSec={1.3} stagger={0.03} />
      </div>
      <div style={{ position: "absolute", right: layout.margin, top: 128, ...rise(frame, 1.4) }}>
        <SimulatedTag label="Simulated positions · altitudes exaggerated" />
      </div>

      {/* left — tracked objects */}
      <div style={{ position: "absolute", left: layout.margin, top: 372, width: 372, ...slide(frame, 1.2, -1, 1.0, 50) }}>
        <GlassPanel tone="deep" radius={24} padding={22}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Eyebrow tone="blue">Tracked objects</Eyebrow>
            <Text t={type.labelS} color={ink.quiet}>{SATS.length + 1}</Text>
          </div>
          <div style={{ marginTop: 14 }}>
            {SATS.map((s, i) => {
              const on = i === selK;
              return (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 12px", margin: "0 -12px", borderRadius: 12, background: on ? "rgba(190,215,255,0.09)" : "transparent", boxShadow: on ? `inset 0 0 0 1px ${line.soft}` : undefined }}>
                  <div style={{ width: 8, height: 8, borderRadius: 8, background: on ? color.white : color.blueBright, boxShadow: on ? "0 0 12px rgba(255,255,255,0.9)" : undefined, opacity: on ? 1 : 0.55 }} />
                  <div style={{ flex: 1 }}>
                    <Text t={{ ...type.h3, size: 17, weight: on ? 500 : 400 }} color={on ? color.white : ink.secondary}>{s.name}</Text>
                    <Text t={{ ...type.labelS, size: 10 }} color={ink.quiet} upper style={{ marginTop: 2 }}>{s.note}</Text>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <Text t={{ ...type.labelS, size: 10 }} color={on ? color.blueBright : ink.tertiary}>{s.cls}</Text>
                    <Text t={{ ...type.labelS, size: 10 }} color={ink.quiet} style={{ marginTop: 2 }}>{s.altKm.toLocaleString("en-US")} km</Text>
                  </div>
                </div>
              );
            })}
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 12px", margin: "0 -12px", opacity: 0.8 }}>
              <div style={{ width: 8, height: 8, borderRadius: 8, background: color.blueBright, opacity: 0.35 }} />
              <Text t={{ ...type.h3, size: 17, weight: 400 }} color={ink.tertiary} style={{ flex: 1 }}>LEO swarm</Text>
              <Text t={{ ...type.labelS, size: 10 }} color={ink.quiet}>{Math.round(SWARM * swarmIn)} sim.</Text>
            </div>
          </div>
        </GlassPanel>
        <div style={{ marginTop: 16, display: "flex", gap: 14, alignItems: "center", ...rise(frame, 2.2) }}>
          <ProgressRing value={0.72} size={44} stroke={4}><Text t={{ ...type.labelS, size: 9 }}>72</Text></ProgressRing>
          <div>
            <Text t={{ ...type.labelS, size: 10 }} color={color.silverMuted} upper>Sim clock · ×120</Text>
            <Text t={{ ...type.dataL, size: 26 }} style={{ fontVariantNumeric: "tabular-nums" }}>{clock}<span style={{ fontSize: 12, color: ink.quiet }}> UTC</span></Text>
          </div>
        </div>
      </div>

      {/* reticle + label on the selected satellite */}
      {(() => {
        const sp = screen[selK].p;
        if (!sp.visible) return null;
        return (
          <div style={{ opacity: swap }}>
            <Reticle x={sp.x} y={sp.y} size={34} progress={swap} tone={color.white} />
            <div style={sp.x > 1080 ? { position: "absolute", right: 1920 - (sp.x - 38), top: sp.y - 52, textAlign: "right" } : { position: "absolute", left: sp.x + 38, top: sp.y - 52 }}>
              <GlassPanel tone="deep" radius={12} padding="8px 14px">
                <Text t={{ ...type.h3, size: 17, weight: 500 }}>{sel.name}</Text>
                <Text t={{ ...type.labelS, size: 10 }} color={color.amber} upper style={{ marginTop: 2 }}>{sel.altKm.toLocaleString("en-US")} km · {stats.velocity.toFixed(2)} km/s</Text>
              </GlassPanel>
            </div>
          </div>
        );
      })()}

      {/* right — telemetry */}
      <div style={{ position: "absolute", right: layout.margin, top: 170, width: 430 }}>
        <div style={slide(frame, 1.3, 1, 1.0, 60)}>
          <GlassPanel tone="deep" radius={24} padding={24}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Eyebrow tone="amber">Telemetry</Eyebrow>
              <Chip tone="blue" dot>{sel.cls} · {sel.incDeg < 1 ? "equatorial" : `${sel.incDeg}° inc.`}</Chip>
            </div>
            <div style={{ opacity: 0.35 + 0.65 * swap }}>
              <Text t={{ ...type.h2, size: 32 }} style={{ marginTop: 12 }}>{sel.name}</Text>
              <div style={{ height: 6 }} />
              <DataRow label="Altitude" value={Math.round(sel.altKm * Math.min(1, swap + 0.0)).toLocaleString("en-US")} unit="km" />
              <DataRow label="Velocity" value={(stats.velocity * swap).toFixed(2)} unit="km/s" accent />
              <DataRow label="Orbital period" value={fmtPeriod(stats.periodMin)} />
              <DataRow label="Inclination" value={sel.incDeg.toFixed(1)} unit="°" />
            </div>
          </GlassPanel>
        </div>
        <div style={{ marginTop: 16, ...slide(frame, 1.6, 1, 1.0, 60) }}>
          <GlassPanel tone="deep" radius={24} padding={22}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <Eyebrow tone="blue">Altitude · last orbit</Eyebrow>
              <Text t={{ ...type.labelS, size: 10 }} color={ink.quiet} upper>km · simulated</Text>
            </div>
            <div style={{ marginTop: 16 }}>
              <AreaChart values={altSeries} progress={p01(frame, selStart + 0.6, 1.8, ease.glide)} width={382} height={62} id={`alt${selK}`} />
            </div>
          </GlassPanel>
        </div>
        <div style={{ marginTop: 16, ...slide(frame, 1.9, 1, 1.0, 60) }}>
          <GlassPanel tone="deep" radius={24} padding={22}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <Eyebrow tone="blue">Ground track</Eyebrow>
              <Text t={{ ...type.labelS, size: 10 }} color={ink.quiet}>{mapPath.lat.toFixed(1)}° · {mapPath.lon.toFixed(1)}°</Text>
            </div>
            <div style={{ position: "relative", width: MAP_W, height: MAP_H, marginTop: 14, borderRadius: 12, overflow: "hidden", boxShadow: `inset 0 0 0 1px ${line.soft}` }}>
              <Img src={staticFile("textures/earth_night_4k.jpg")} style={{ position: "absolute", inset: 0, width: MAP_W, height: MAP_H, objectFit: "cover", opacity: 0.95, filter: "brightness(2.2) contrast(1.1)" }} />
              <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", inset: 0 }}>
                {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={0} x2={MAP_W} y1={MAP_H * f} y2={MAP_H * f} stroke="rgba(190,215,255,0.14)" strokeDasharray="2 4" />)}
                {[0.25, 0.5, 0.75].map((f) => <line key={`v${f}`} y1={0} y2={MAP_H} x1={MAP_W * f} x2={MAP_W * f} stroke="rgba(190,215,255,0.14)" strokeDasharray="2 4" />)}
                {mapPath.d.map((d, i) => <path key={i} d={d} fill="none" stroke={color.amber} strokeWidth={1.8} strokeLinecap="round" opacity={0.95} />)}
                <circle cx={mapPath.dot[0]} cy={mapPath.dot[1]} r={11} fill="none" stroke={color.white} strokeOpacity={0.5} />
                <circle cx={mapPath.dot[0]} cy={mapPath.dot[1]} r={4} fill={color.white} />
              </svg>
            </div>
          </GlassPanel>
        </div>
      </div>
    </AbsoluteFill>
  );
};
