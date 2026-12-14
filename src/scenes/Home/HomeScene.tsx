import { useMemo, useRef, type FC } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Button } from "../../components/interface/Button";
import { BarChart, ProgressRing } from "../../components/interface/charts";
import { Chip, SimulatedTag } from "../../components/interface/Chip";
import { GlassPanel } from "../../components/interface/GlassPanel";
import { ArrowUpRight, Bell, Search } from "../../components/interface/icons";
import { NavPill } from "../../components/interface/NavPill";
import { SunFlare } from "../../components/interface/SunFlare";
import { SkyDome } from "../../components/three/SkyDome";
import { SpaceStage } from "../../components/three/SpaceStage";
import { Stars } from "../../components/three/Stars";
import { Earth, Jupiter, Mars, Saturn } from "../../components/three/planets/TexturedPlanet";
import { Eyebrow } from "../../components/typography/Eyebrow";
import { Wordmark } from "../../components/typography/OrbitMark";
import { SplitReveal } from "../../components/typography/SplitReveal";
import { Text } from "../../components/typography/Text";
import { DISCOVERIES } from "../../data/discoveries";
import { cloudShift, earthSpin, EARTH_HERO, type SceneProps } from "../../film/shared";
import { ease } from "../../motion/easing";
import { float, p01, rise } from "../../motion/reveal";
import { useGsapTimeline } from "../../motion/useGsapTimeline";
import { Backdrop } from "../../styles/Backdrop";
import { color, ink, layout, line, type } from "../../styles/tokens";
import { makeProjector, pxPerUnit } from "../../utils/projection";

const CARD_W = 414;
const CARD_H = 262;
const CARD_Y = 748;
const cardX = (i: number) => layout.margin + i * (CARD_W + 24);

const fmtCountdown = (s: number) => {
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  const z = (n: number) => String(n).padStart(2, "0");
  return { d: z(d), h: z(h), m: z(m), s: z(sec) };
};

const EXO_YEARS = ["2010", "12", "14", "16", "18", "20", "22", "24"];
const EXO_COUNT = [490, 780, 1800, 3400, 3900, 4300, 5000, 5600]; // approximate cumulative confirmed exoplanets (rounded)

const MINI = [
  { name: "Mars", sub: "Sol 24 h 39 m", C: Mars, r: 0.1, tilt: [0, 0.44] as [number, number] },
  { name: "Saturn", sub: "Day ≈ 10.6 h", C: Saturn, r: 0.072, tilt: [0.5, 0] as [number, number] },
  { name: "Jupiter", sub: "Day 9 h 56 m", C: Jupiter, r: 0.125, tilt: [0, 0.05] as [number, number] },
];

/** SCENE 2 · 8–20 s — the ORBIT home interface. */
export const HomeScene: FC<SceneProps> = ({ offset }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const g = (offset + frame) / fps;
  const root = useRef<HTMLDivElement>(null);

  useGsapTimeline(root, (tl) => {
    tl.from(".h-stat", { opacity: 0, x: 36, duration: 1.0, ease: "expo.out", stagger: 0.13 }, 1.0);
    tl.from(".h-card", { opacity: 0, y: 84, duration: 1.2, ease: "expo.out", stagger: 0.15 }, 1.7);
  });

  // camera: identical to the end of the Opening, then a very slow push-in
  const camZ = 6 - 0.16 * p01(frame, 2, 10, ease.glide);
  const camPos: [number, number, number] = [0, 0, camZ];
  const project = useMemo(() => makeProjector({ position: [0, 0, 6], width, height }), [width, height]);
  const [px, py, pz] = EARTH_HERO.position;
  const limb = project([px - EARTH_HERO.radius * 0.74, py + EARTH_HERO.radius * 0.62, pz]);

  // featured discovery carousel
  const swap = p01(frame, 8.0, 0.9, ease.glide);
  const d0 = DISCOVERIES[0];
  const d1 = DISCOVERIES[1];

  // upcoming mission countdown (illustrative)
  const remaining = 12 * 86400 + 4 * 3600 + 31 * 60 + 18 - t;
  const cd = fmtCountdown(remaining);
  const ring = 0.62 + 0.0008 * t;

  // featured-planet highlight cycles
  const active = Math.floor((t - 3.2) / 1.7) % 3;

  // mini planets live in a second canvas ABOVE the glass so they stay sharp
  const ppu = pxPerUnit(6);
  const toWorld = (x: number, y: number): [number, number, number] => [(x - width / 2) / ppu, -(y - height / 2) / ppu, 0];

  const stats = [
    { v: "07", l: "Active missions", note: "illustrative" },
    { v: "6,000+", l: "Confirmed exoplanets", note: "NASA Exoplanet Archive" },
    { v: "12,000+", l: "Active satellites in orbit", note: "rounded" },
  ];

  return (
    <AbsoluteFill ref={root}>
      <Backdrop bloom={false} />

      {/* Earth + stars (continuous with the Opening) */}
      <SpaceStage width={width} height={height} time={g} cameraPosition={camPos} stars={false}>
        <SkyDome gain={0.36} />
        <Stars time={g} seed={7} count={3600} radius={90} />
        <Stars time={g} seed={91} count={900} radius={38} size={1.5} />
        <Earth radius={EARTH_HERO.radius} position={EARTH_HERO.position} rotationY={earthSpin(g)} cloudShift={cloudShift(g)} />
      </SpaceStage>
      <SunFlare x={limb.x} y={limb.y} intensity={0.55 - 0.3 * p01(frame, 1, 4, ease.linear)} />

      {/* header */}
      <div style={{ position: "absolute", left: layout.margin, top: 64 }}>
        <Wordmark size={60} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 54, display: "flex", justifyContent: "center", ...rise(frame, 0.35, 0.9, -18, 0) }}>
        <NavPill items={["Home", "Solar System", "Planets", "Missions", "Tracking", "Discoveries"]} active={0} />
      </div>
      <div style={{ position: "absolute", right: layout.margin, top: 58, display: "flex", gap: 12, alignItems: "center", ...rise(frame, 0.5, 0.9, -18, 0) }}>
        {[<Search key="s" />, <Bell key="b" />].map((ic, i) => (
          <GlassPanel key={i} tone="deep" radius={999} padding={0} style={{ width: 52, height: 52, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "relative", top: 0, display: "flex", alignItems: "center", justifyContent: "center", height: 52 }}>{ic}</div>
            {i === 1 ? <div style={{ position: "absolute", top: 12, right: 13, width: 8, height: 8, borderRadius: 8, background: color.amber, boxShadow: "0 0 10px rgba(242,180,98,0.9)" }} /> : null}
          </GlassPanel>
        ))}
        <div style={{ width: 52, height: 52, borderRadius: 52, background: "radial-gradient(circle at 35% 30%, #C9D2DE, #4a5a78 70%, #1a2540)", boxShadow: `inset 0 0 0 1px ${line.firm}` }} />
      </div>

      {/* hero copy */}
      <div style={{ position: "absolute", left: layout.margin, top: 186 }}>
        <div style={rise(frame, 0.7)}><Chip tone="blue" dot>Today in space</Chip></div>
        <div style={{ height: 26 }} />
        <SplitReveal text="Our world." t={{ ...type.displayL, size: 84, stretch: 118 }} startSec={0.9} />
        <SplitReveal text="Then everything" t={{ ...type.displayL, size: 84, stretch: 118 }} startSec={1.15} />
        <SplitReveal text="beyond." t={{ ...type.editorialXL, size: 112 }} color={color.blueBright} italic startSec={1.5} stagger={0.045} />
        <div style={{ height: 22 }} />
        <div style={rise(frame, 2.0)}>
          <Text t={type.bodyL} color={ink.secondary} style={{ width: 620 }}>Fly to real worlds, follow missions and read the sky — in one calm, cinematic atlas.</Text>
        </div>
        <div style={{ height: 28 }} />
        <div style={{ display: "flex", gap: 14, ...rise(frame, 2.3) }}>
          <Button style={{ boxShadow: `0 14px 40px -12px rgba(143,203,255,${0.45 + 0.2 * Math.sin(t * 2.2)})` }}>Start exploring</Button>
          <Button variant="ghost">View star map</Button>
        </div>
      </div>

      {/* exploration statistics (morphs out of the Opening's telemetry panel) */}
      <div style={{ position: "absolute", right: layout.margin, top: 150, width: 380 }}>
        <GlassPanel tone="deep" radius={24} padding={26}>
          <div className="h-stat" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Eyebrow tone="amber">Exploration today</Eyebrow>
            <SimulatedTag label="Rounded" />
          </div>
          {stats.map((s, i) => (
            <div key={s.l} className="h-stat" style={{ marginTop: i === 0 ? 20 : 0, padding: "14px 0", borderBottom: i < 2 ? `1px solid ${line.hair}` : undefined, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <Text t={{ ...type.dataL, size: 42 }}>{s.v}</Text>
              <div style={{ textAlign: "right" }}>
                <Text t={{ ...type.caption, size: 14 }} color={ink.secondary}>{s.l}</Text>
                <Text t={{ ...type.labelS, size: 10 }} color={ink.quiet} upper style={{ marginTop: 3 }}>{s.note}</Text>
              </div>
            </div>
          ))}
        </GlassPanel>
      </div>

      {/* bottom row */}
      {/* 1 — featured discovery */}
      <div className="h-card" style={{ position: "absolute", left: cardX(0), top: CARD_Y, width: CARD_W, height: CARD_H }}>
        <div style={{ transform: `translateY(${float(frame, 0)}px)`, width: "100%", height: "100%" }}>
          <GlassPanel tone="deep" radius={26} padding={0} style={{ width: "100%", height: "100%", overflow: "hidden" }}>
           <div style={{ position: "relative", width: CARD_W, height: CARD_H }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, overflow: "hidden" }}>
              <Img src={staticFile(d0.image)} style={{ position: "absolute", left: -20, top: -60, width: CARD_W + 40, height: "auto", opacity: 1 - swap, transform: `scale(${1.04 + 0.05 * (t / 12)})`, transformOrigin: "50% 40%" }} />
              <Img src={staticFile(d1.image)} style={{ position: "absolute", left: -10, top: -90, width: CARD_W + 20, height: "auto", opacity: swap, transform: `scale(${1.04 + 0.05 * (t / 12)})` }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(2,4,10,0.15) 0%, rgba(2,4,10,0.2) 35%, rgba(2,4,10,0.88) 100%)" }} />
            </div>
            <div style={{ position: "absolute", left: 24, right: 24, top: 20, display: "flex", justifyContent: "space-between" }}>
              <Eyebrow tone="white">Featured discovery</Eyebrow>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                {[0, 1, 2].map((i) => (<div key={i} style={{ width: i === (swap > 0.5 ? 1 : 0) ? 20 : 6, height: 6, borderRadius: 6, background: i === (swap > 0.5 ? 1 : 0) ? color.white : "rgba(255,255,255,0.3)" }} />))}
              </div>
            </div>
            <div style={{ position: "absolute", left: 24, right: 24, bottom: 20 }}>
              <div style={{ position: "relative", height: 44 }}>
                <Text t={{ ...type.editorialM, size: 40 }} style={{ position: "absolute", opacity: 1 - swap }}>{d0.name}</Text>
                <Text t={{ ...type.editorialM, size: 40 }} style={{ position: "absolute", opacity: swap }}>{d1.name}</Text>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                <Text t={type.labelS} color={ink.secondary} upper>{swap > 0.5 ? d1.instrument : d0.instrument}</Text>
                <Text t={type.labelS} color={color.blueBright} upper>{swap > 0.5 ? d1.distance : d0.distance} away</Text>
              </div>
            </div>
           </div>
          </GlassPanel>
        </div>
      </div>

      {/* 2 — upcoming mission */}
      <div className="h-card" style={{ position: "absolute", left: cardX(1), top: CARD_Y, width: CARD_W, height: CARD_H }}>
        <div style={{ transform: `translateY(${float(frame, 1.3)}px)`, width: "100%", height: "100%" }}>
          <GlassPanel tone="default" radius={26} padding={24} style={{ width: "100%", height: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Eyebrow tone="blue">Upcoming mission</Eyebrow>
              <Chip tone="amber" dot>Window open</Chip>
            </div>
            <div style={{ height: 16 }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <Text t={{ ...type.h2, size: 34 }}>Meridian-1</Text>
                <Text t={type.caption} color={ink.tertiary} style={{ marginTop: 4 }}>Concept orbiter · illustrative data</Text>
              </div>
              <ProgressRing value={ring * p01(frame, 2.2, 1.6)} size={92} stroke={5}>
                <Text t={{ ...type.dataL, size: 26 }}>{Math.round(ring * 100 * p01(frame, 2.2, 1.6))}<span style={{ fontSize: 13, color: ink.tertiary }}>%</span></Text>
              </ProgressRing>
            </div>
            <div style={{ height: 14 }} />
            <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
              {[[cd.d, "d"], [cd.h, "h"], [cd.m, "m"], [cd.s, "s"]].map(([v, u], i) => (
                <div key={u} style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                  <Text t={{ ...type.dataL, size: 38 }} color={i === 0 ? color.amber : color.white} style={{ fontVariantNumeric: "tabular-nums" }}>{v}</Text>
                  <Text t={type.labelS} color={ink.tertiary} upper>{u}</Text>
                </div>
              ))}
            </div>
          </GlassPanel>
        </div>
      </div>

      {/* 3 — exploration statistics chart */}
      <div className="h-card" style={{ position: "absolute", left: cardX(2), top: CARD_Y, width: CARD_W, height: CARD_H }}>
        <div style={{ transform: `translateY(${float(frame, 2.6)}px)`, width: "100%", height: "100%" }}>
          <GlassPanel tone="deep" radius={26} padding={24} style={{ width: "100%", height: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <Eyebrow tone="blue">Worlds found</Eyebrow>
              <Text t={type.labelS} color={ink.quiet} upper>Exoplanets · cumulative</Text>
            </div>
            <div style={{ height: 12 }} />
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                <Text t={{ ...type.dataXL, size: 54 }}>{Math.round(5600 * p01(frame, 2.4, 1.8)).toLocaleString("en-US")}</Text>
                <Text t={type.labelS} color={color.blueBright} upper>2024</Text>
              </div>
              <Text t={{ ...type.labelS, size: 9 }} color={ink.quiet} upper style={{ textAlign: "right", lineHeight: 1.5 }}>Rounded<br />NASA Exoplanet Archive</Text>
            </div>
            <div style={{ height: 10 }} />
            <BarChart values={EXO_COUNT} labels={EXO_YEARS} progress={p01(frame, 2.6, 1.8, ease.linear)} width={366} height={62} highlight={7} />
          </GlassPanel>
        </div>
      </div>

      {/* 4 — featured planets (3D sits in the overlay canvas below) */}
      <div className="h-card" style={{ position: "absolute", left: cardX(3), top: CARD_Y, width: CARD_W, height: CARD_H }}>
        <div style={{ transform: `translateY(${float(frame, 3.9)}px)`, width: "100%", height: "100%" }}>
          <GlassPanel tone="deep" radius={26} padding={0} style={{ width: "100%", height: "100%" }}>
           <div style={{ position: "relative", width: CARD_W, height: CARD_H }}>
            <div style={{ position: "absolute", left: 24, right: 24, top: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Eyebrow tone="blue">Featured planets</Eyebrow>
              <ArrowUpRight size={18} />
            </div>
            <div style={{ position: "absolute", left: 24, right: 24, bottom: 22, display: "flex", justifyContent: "space-between" }}>
              {MINI.map((m, i) => (
                <div key={m.name} style={{ width: 118, textAlign: "center" }}>
                  <Text t={{ ...type.h3, size: 20, weight: 500 }} color={i === active ? color.white : ink.secondary}>{m.name}</Text>
                  <Text t={{ ...type.labelS, size: 10 }} color={i === active ? color.blueBright : ink.quiet} upper style={{ marginTop: 4 }}>{m.sub}</Text>
                </div>
              ))}
            </div>
           </div>
          </GlassPanel>
        </div>
      </div>

      {/* overlay canvas for the mini planets: same camera maths as the DOM → they land on the card */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: Math.min(1, Math.max(0, (t - 2.0) / 0.9)) }}>
        <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 6], fov: 30, near: 0.1, far: 100 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          {MINI.map((m, i) => {
            const cx = cardX(3) + 24 + 59 + i * ((CARD_W - 48 - 118) / 2);
            const cy = CARD_Y + 150 + float(frame, 3.9) + (i === active ? -4 : 0);
            const C = m.C;
            return <C key={m.name} radius={m.r * (i === active ? 1.08 : 1)} position={toWorld(cx, cy)} rotationY={g * 0.35 + i} tilt={m.tilt} sun={[-0.82, 0.42, 0.55]} />;
          })}
        </ThreeCanvas>
      </div>
    </AbsoluteFill>
  );
};
