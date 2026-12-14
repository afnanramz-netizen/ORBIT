import type { FC } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip } from "../../components/interface/Chip";
import { GlassPanel } from "../../components/interface/GlassPanel";
import { HairlineGrid } from "../../components/interface/HairlineGrid";
import { SpaceStage } from "../../components/three/SpaceStage";
import { StudyPlanet } from "../../components/three/StudyPlanet";
import { Eyebrow } from "../../components/typography/Eyebrow";
import { Wordmark } from "../../components/typography/OrbitMark";
import { Text } from "../../components/typography/Text";
import { Backdrop } from "../../styles/Backdrop";
import { color, ink, layout, line, type } from "../../styles/tokens";

const SWATCHES = [
  { name: "Space Black", hex: color.space, role: "Ground", share: "62%" },
  { name: "Midnight Navy", hex: color.navy900, role: "Depth", share: "18%" },
  { name: "Atmospheric Blue", hex: color.blue, role: "Light · interaction", share: "8%" },
  { name: "Lunar Silver", hex: color.silver, role: "Structure", share: "5%" },
  { name: "Soft White", hex: color.white, role: "Type", share: "4%" },
  { name: "Stellar Amber", hex: color.amber, role: "Signal", share: "≤3%" },
];

export const DirectionBoard: FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Backdrop />
      <HairlineGrid width={width} height={height} columns={6} opacity={0.8} />
      <SpaceStage width={width} height={height} time={frame / 60}>
        <StudyPlanet radius={2.45} position={[2.6, -2.35, 0]} rotationY={2.35} tilt={0.35} cloudDrift={0.2} />
      </SpaceStage>

      {/* Sun flare riding the limb — amber, tiny, restrained */}
      <div
        style={{
          position: "absolute",
          left: 1000,
          top: 420,
          width: 520,
          height: 520,
          background: "radial-gradient(closest-side, rgba(242,180,98,0.20), rgba(242,180,98,0))",
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      {/* Header */}
      <div style={{ position: "absolute", left: layout.margin, top: 64, right: layout.margin, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Wordmark size={60} />
        <Eyebrow tone="silver">Creative direction · Phase 1 · v1</Eyebrow>
      </div>

      {/* Statement */}
      <div style={{ position: "absolute", left: layout.margin, top: 232, width: 960 }}>
        <Eyebrow tone="blue">Tagline</Eyebrow>
        <div style={{ height: 28 }} />
        <Text t={{ ...type.displayL, size: 104, stretch: 118 }} style={{ textWrap: "balance" }}>
          Explore Beyond
        </Text>
        <Text t={{ ...type.editorialXL, size: 128 }} color={color.blueBright} italic style={{ marginTop: 6 }}>
          what you know.
        </Text>
        <div style={{ height: 36 }} />
        <Text t={type.bodyL} color={ink.secondary} style={{ width: 640 }}>
          A photographic space-exploration product. Real light on real worlds, framed by quiet instruments of smoked glass.
        </Text>
        <div style={{ height: 32 }} />
        <div style={{ display: "flex", gap: 12 }}>
          <Chip tone="blue" dot>Photographic realism</Chip>
          <Chip>Quiet instruments</Chip>
          <Chip>Deliberate motion</Chip>
        </div>
      </div>

      {/* Lighting note — floating glass, like a mission HUD callout */}
      <GlassPanel tone="deep" radius={24} padding={26} style={{ position: "absolute", right: layout.margin, top: 150, width: 380 }}>
        <Eyebrow tone="amber">Lighting</Eyebrow>
        <div style={{ height: 14 }} />
        <Text t={type.h3} color={color.white}>One Sun. One key light.</Text>
        <div style={{ height: 8 }} />
        <Text t={type.caption} color={ink.tertiary}>
          Upper-left, low, warm. Every planet, satellite and glass highlight agrees with it. Blue lives in the atmosphere; amber appears only where the Sun does.
        </Text>
      </GlassPanel>

      {/* Palette */}
      <div style={{ position: "absolute", left: layout.margin, bottom: 72, display: "flex", gap: 14 }}>
        {SWATCHES.map((s) => (
          <GlassPanel key={s.hex} tone="deep" radius={20} padding={14} style={{ width: 168 }}>
            <div
              style={{
                height: 76,
                borderRadius: 12,
                background: s.hex,
                boxShadow: `inset 0 0 0 1px ${line.soft}`,
                marginBottom: 14,
              }}
            />
            <Text t={{ ...type.caption, weight: 500 }} color={color.white}>{s.name}</Text>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              <Text t={type.labelS} color={color.silverMuted}>{s.hex}</Text>
              <Text t={type.labelS} color={s.hex === color.amber ? color.amber : color.silverMuted}>{s.share}</Text>
            </div>
            <Text t={{ ...type.caption, size: 13 }} color={ink.quiet} style={{ marginTop: 4 }}>{s.role}</Text>
          </GlassPanel>
        ))}
      </div>
      <div style={{ position: "absolute", left: layout.margin, bottom: 40 }}>
        <Text t={type.labelS} color={ink.quiet} upper>Swatches show target share of frame</Text>
      </div>
      <div style={{ position: "absolute", right: layout.margin, bottom: 40 }}>
        <Text t={type.labelS} color={ink.tertiary} upper>Procedural lighting study · real imagery arrives in Phase 3</Text>
      </div>
    </AbsoluteFill>
  );
};
