import type { FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { Button } from "../../components/interface/Button";
import { Chip, SimulatedTag } from "../../components/interface/Chip";
import { GlassPanel } from "../../components/interface/GlassPanel";
import { NavPill } from "../../components/interface/NavPill";
import { Stat } from "../../components/interface/Stat";
import { SpaceStage } from "../../components/three/SpaceStage";
import { Eyebrow } from "../../components/typography/Eyebrow";
import { OrbitMark, Wordmark } from "../../components/typography/OrbitMark";
import { Text } from "../../components/typography/Text";
import { ease, timing } from "../../motion/easing";
import { Backdrop } from "../../styles/Backdrop";
import { color, ink, layout, line, type } from "../../styles/tokens";

const Card: FC<{ x: number; w: number; title: string; sub: string; children: ReactNode }> = ({ x, w, title, sub, children }) => (
  <GlassPanel tone="deep" radius={28} padding={32} style={{ position: "absolute", left: x, top: 168, width: w, height: 840 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
      <Eyebrow tone="blue">{title}</Eyebrow>
      <Text t={type.labelS} color={ink.quiet} upper>{sub}</Text>
    </div>
    <div style={{ height: 26 }} />
    {children}
  </GlassPanel>
);

const Rule = () => <div style={{ height: 1, background: line.hair, margin: "22px 0" }} />;

const Spec: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <div>
    <Text t={type.labelS} color={color.silverMuted} upper style={{ marginBottom: 12 }}>{label}</Text>
    {children}
  </div>
);

const Curve: FC<{ name: string; css: string; use: string; fn: (t: number) => number }> = ({ name, css, use, fn }) => {
  const W = 120, H = 72, pad = 6;
  const pts = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return `${i === 0 ? "M" : "L"} ${pad + t * (W - pad * 2)} ${H - pad - fn(t) * (H - pad * 2)}`;
  }).join(" ");
  return (
    <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
      <svg width={W} height={H} style={{ flexShrink: 0 }}>
        <rect x={pad} y={pad} width={W - pad * 2} height={H - pad * 2} fill="none" stroke={line.hair} />
        <path d={`M ${pad} ${H - pad} L ${W - pad} ${pad}`} stroke={line.hair} strokeDasharray="2 4" />
        <path d={pts} fill="none" stroke={color.blue} strokeWidth={2} strokeLinecap="round" />
        <circle cx={W - pad} cy={pad} r={3} fill={color.amber} />
      </svg>
      <div>
        <Text t={{ ...type.caption, weight: 500 }} color={color.white}>{name}</Text>
        <Text t={type.labelS} color={color.silverMuted} style={{ marginTop: 4 }}>{css}</Text>
        <Text t={{ ...type.caption, size: 13 }} color={ink.tertiary} style={{ marginTop: 4 }}>{use}</Text>
      </div>
    </div>
  );
};

const SCALE: [string, number][] = [
  ["Display XL", 168], ["Display L", 112], ["H1", 48], ["Body", 18], ["Label", 13],
];

const TIMES: [string, number][] = [
  ["micro", timing.micro],
  ["ui", timing.ui],
  ["panel", timing.panel],
  ["scene", timing.scene],
  ["camera", timing.camera],
];

export const SystemBoard: FC = () => (
  <AbsoluteFill>
    <Backdrop />
    <SpaceStage width={1920} height={1080} stars starSeed={21} />

    <div style={{ position: "absolute", left: layout.margin, top: 56, right: layout.margin, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <Wordmark size={60} />
      <Eyebrow>Design system · tokens v1 · authored at 1920×1080</Eyebrow>
    </div>

    {/* ─────────── TYPOGRAPHY ─────────── */}
    <Card x={layout.margin} w={560} title="Typography" sub="4 voices · all OFL">
      <Spec label="Display — Archivo Expanded · 300">
        <Text t={type.displayM} style={{ whiteSpace: "nowrap" }}>Explore</Text>
      </Spec>
      <Rule />
      <Spec label="Editorial — Instrument Serif">
        <Text t={{ ...type.editorialXL, size: 72 }} italic color={color.blueBright}>beyond the known</Text>
      </Spec>
      <Rule />
      <Spec label="Interface — Geist">
        <Text t={type.h3}>Orbital insertion confirmed</Text>
        <Text t={type.body} color={ink.secondary} style={{ marginTop: 8 }}>All systems nominal. Telemetry is being relayed to ground stations on schedule.</Text>
      </Spec>
      <Rule />
      <Spec label="Data — Archivo figures · Geist Mono labels">
        <div style={{ display: "flex", gap: 44, alignItems: "flex-end" }}>
          <Stat label="Altitude" value="408" unit="km" />
          <Stat label="Velocity" value="7.66" unit="km/s" />
        </div>
        <div style={{ marginTop: 16 }}><SimulatedTag /></div>
      </Spec>
      <Rule />
      <Spec label="Scale (px @1920)">
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          {SCALE.map(([n, px]) => (
            <div key={n} style={{ display: "grid", gridTemplateColumns: "92px 1fr 34px", alignItems: "center", gap: 12 }}>
              <Text t={type.labelS} color={color.silverMuted} upper>{n}</Text>
              <div style={{ height: 3, borderRadius: 3, background: "rgba(190,215,255,0.08)" }}>
                <div style={{ width: `${Math.max(3, (px / 168) * 100)}%`, height: "100%", borderRadius: 3, background: color.silver, opacity: 0.7 }} />
              </div>
              <Text t={type.labelS} color={ink.tertiary}>{px}</Text>
            </div>
          ))}
        </div>
      </Spec>
    </Card>

    {/* ─────────── MATERIALS ─────────── */}
    <Card x={layout.margin + 560 + 24} w={604} title="Materials & components" sub="smoked glass · lit from above">
      {/* glass tones over a luminous backdrop so the blur is legible */}
      <div style={{ position: "relative", height: 210, borderRadius: 22, overflow: "hidden", background: color.space, boxShadow: `inset 0 0 0 1px ${line.hair}` }}>
        <div style={{ position: "absolute", left: -40, top: -60, width: 330, height: 330, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #8FCBFF 0%, #2f78d6 45%, #0b2a66 100%)" }} />
        <div style={{ position: "absolute", right: -50, bottom: -90, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle at 40% 30%, #F2B462 0%, #b9722a 40%, rgba(60,30,10,0) 72%)", opacity: 0.85 }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", gap: 14, padding: 22, alignItems: "center" }}>
          {(["default", "deep", "light"] as const).map((t) => (
            <GlassPanel key={t} tone={t} radius={20} padding={18} style={{ flex: 1, height: 150 }}>
              <Text t={type.labelS} color={color.white} upper>{t}</Text>
              <Text t={{ ...type.caption, size: 13 }} color={ink.tertiary} style={{ marginTop: 8 }}>
                {t === "default" ? "Panels, cards" : t === "deep" ? "Over bright 3D" : "Highlights, selected"}
              </Text>
            </GlassPanel>
          ))}
        </div>
      </div>
      <Rule />
      <Spec label="Chips · status · honesty label">
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <Chip>Neutral</Chip>
          <Chip tone="blue" dot>Live</Chip>
          <Chip tone="amber" dot>Launch window</Chip>
          <SimulatedTag label="Illustrative" style={{ marginLeft: 8 }} />
        </div>
      </Spec>
      <Rule />
      <Spec label="Buttons">
        <div style={{ display: "flex", gap: 14 }}>
          <Button>Launch mission</Button>
          <Button variant="ghost">View star map</Button>
        </div>
      </Spec>
      <Rule />
      <Spec label="Navigation capsule">
        <NavPill items={["Home", "Planets", "Missions", "Tracking"]} active={1} />
      </Spec>
      <Rule />
      <Spec label="Progress · figure with signal accent">
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <Stat label="Mission progress" value="82" unit="%" accent />
          <div style={{ flex: 1, height: 6, borderRadius: 6, background: "rgba(190,215,255,0.10)", overflow: "hidden", boxShadow: `inset 0 0 0 1px ${line.hair}` }}>
            <div style={{ width: "82%", height: "100%", borderRadius: 6, background: `linear-gradient(90deg, ${color.blueDeep}, ${color.blueBright})`, boxShadow: "0 0 16px rgba(77,163,255,0.7)" }} />
          </div>
        </div>
      </Spec>
    </Card>

    {/* ─────────── MOTION & MARK ─────────── */}
    <Card x={layout.margin + 560 + 24 + 604 + 24} w={1920 - layout.margin * 2 - 560 - 604 - 48} title="Motion & mark" sub="deterministic · 60 fps">
      <Spec label="Easing — no bounce, no overshoot">
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Curve name="cinematic" css="bezier(0.16, 1, 0.3, 1)" use="Entrances, UI settle" fn={ease.cinematic} />
          <Curve name="glide" css="bezier(0.65, 0, 0.35, 1)" use="Camera & scene travel" fn={ease.glide} />
          <Curve name="reveal" css="bezier(0.77, 0, 0.175, 1)" use="Circular reveals, wipes" fn={ease.reveal} />
        </div>
      </Spec>
      <Rule />
      <Spec label="Timing (seconds)">
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {TIMES.map(([n, s]) => (
            <div key={n} style={{ display: "grid", gridTemplateColumns: "70px 1fr 40px", alignItems: "center", gap: 14 }}>
              <Text t={type.labelS} color={color.silverMuted} upper>{n}</Text>
              <div style={{ height: 4, borderRadius: 4, background: "rgba(190,215,255,0.08)" }}>
                <div style={{ width: `${(s / 2) * 100}%`, height: "100%", borderRadius: 4, background: n === "camera" ? color.amber : color.blue, opacity: 0.9 }} />
              </div>
              <Text t={type.labelS} color={ink.tertiary}>{s.toFixed(2)}</Text>
            </div>
          ))}
        </div>
      </Spec>
      <Rule />
      <Spec label="The mark — planet · orbit · one point of light">
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <OrbitMark size={120} satellite={0.62} />
          <OrbitMark size={56} satellite={0.62} />
          <OrbitMark size={28} satellite={0.62} />
        </div>
      </Spec>
      <Rule />
      <Text t={{ ...type.caption, size: 13 }} color={ink.tertiary}>
        Grid: 12 columns · 96 px margin · 24 px gutter · 8 px baseline. Authored at 1920×1080; rendered at 2× for true 4K.
      </Text>
    </Card>
  </AbsoluteFill>
);
