import { useRef, type FC } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip, SimulatedTag } from "../../components/interface/Chip";
import { GlassPanel } from "../../components/interface/GlassPanel";
import { SpaceStage } from "../../components/three/SpaceStage";
import { StudyPlanet } from "../../components/three/StudyPlanet";
import { Eyebrow } from "../../components/typography/Eyebrow";
import { OrbitMark } from "../../components/typography/OrbitMark";
import { SplitReveal } from "../../components/typography/SplitReveal";
import { Text } from "../../components/typography/Text";
import { ease, progress, sec } from "../../motion/easing";
import { useGsapTimeline } from "../../motion/useGsapTimeline";
import { Backdrop } from "../../styles/Backdrop";
import { color, font, ink, layout, type } from "../../styles/tokens";

/**
 * PIPELINE TEST — 3 s. Exists to prove the stack end to end, not to be a scene:
 *  WebGL + frame-driven camera · seeded stars · GSAP seeked per frame ·
 *  glass blur over a live canvas · per-character type reveal · count-up figures.
 */
export const PipelineTest: FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const root = useRef<HTMLDivElement>(null);

  // Camera dolly: long, eased, never linear.
  const dolly = progress(frame, 0, durationInFrames, ease.glide);
  const camZ = 9.2 - dolly * 2.6;

  // GSAP: glass panel children arrive on a staggered, paused timeline.
  useGsapTimeline(root, (tl) => {
    tl.from(".g-panel", { opacity: 0, y: 36, duration: 0.9, ease: "expo.out" }, 0.9);
    tl.from(".g-item", { opacity: 0, y: 18, duration: 0.7, ease: "expo.out", stagger: 0.1 }, 1.1);
  });

  const markDraw = progress(frame, sec(0.15), sec(1.3), ease.glide);
  const markSat = progress(frame, sec(0.3), sec(2.4), ease.glide);
  const count = progress(frame, sec(1.3), sec(1.4), ease.cinematic);
  const fadeIn = interpolate(frame, [0, sec(0.5)], [1, 0], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill ref={root}>
      <Backdrop />
      <SpaceStage width={width} height={height} time={t} cameraPosition={[0.4 - dolly * 0.4, -0.2 + dolly * 0.2, camZ]} lookAt={[0.5, -0.4, 0]}>
        <StudyPlanet radius={2.5} position={[2.7, -2.5, 0]} rotationY={2.0 + t * 0.16} tilt={0.35} cloudDrift={t * 0.02} />
      </SpaceStage>

      <div style={{ position: "absolute", left: layout.margin, top: 64, display: "flex", alignItems: "center", gap: 28 }}>
        <OrbitMark size={64} draw={markDraw} satellite={markSat} />
        <div style={{ fontFamily: font.display, fontSize: 30, fontWeight: 300, fontStretch: "125%", letterSpacing: "0.44em", color: color.white, opacity: progress(frame, sec(0.9), sec(0.8)) }}>
          ORBIT
        </div>
      </div>

      <div style={{ position: "absolute", left: layout.margin, top: 330 }}>
        <Eyebrow tone="blue">Pipeline test</Eyebrow>
        <div style={{ height: 24 }} />
        <SplitReveal text="Explore Beyond" t={{ ...type.displayL, size: 104, stretch: 118 }} startSec={0.7} />
        <SplitReveal text="what you know." t={{ ...type.editorialXL, size: 128 }} color={color.blueBright} italic startSec={1.2} stagger={0.03} />
      </div>

      <div className="g-panel" style={{ position: "absolute", right: layout.margin, top: 150, width: 380 }}>
        <GlassPanel tone="deep" radius={24} padding={26}>
          <div className="g-item"><Eyebrow tone="amber">Telemetry</Eyebrow></div>
          <div className="g-item" style={{ marginTop: 18, display: "flex", alignItems: "baseline", gap: 10 }}>
            <Text t={type.dataXL}>{(408 * count).toFixed(0)}</Text>
            <Text t={type.labelS} color={color.silverMuted} upper>km altitude</Text>
          </div>
          <div className="g-item" style={{ marginTop: 14 }}><Text t={type.caption} color={ink.tertiary}>Deterministic count-up driven by the frame number.</Text></div>
          <div className="g-item" style={{ marginTop: 18, display: "flex", gap: 10 }}><Chip tone="blue" dot>Live</Chip><SimulatedTag /></div>
        </GlassPanel>
      </div>

      <AbsoluteFill style={{ background: "#02040A", opacity: fadeIn, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
