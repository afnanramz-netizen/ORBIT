import { useMemo, useRef, type FC } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip, SimulatedTag } from "../../components/interface/Chip";
import { GlassPanel } from "../../components/interface/GlassPanel";
import { SunFlare } from "../../components/interface/SunFlare";
import { SkyDome } from "../../components/three/SkyDome";
import { SpaceStage } from "../../components/three/SpaceStage";
import { Stars } from "../../components/three/Stars";
import { Earth } from "../../components/three/planets/TexturedPlanet";
import { Eyebrow } from "../../components/typography/Eyebrow";
import { Wordmark } from "../../components/typography/OrbitMark";
import { SplitReveal } from "../../components/typography/SplitReveal";
import { Text } from "../../components/typography/Text";
import { cloudShift, earthSpin, EARTH_HERO, type SceneProps } from "../../film/shared";
import { ease, progress, sec } from "../../motion/easing";
import { useGsapTimeline } from "../../motion/useGsapTimeline";
import { Backdrop } from "../../styles/Backdrop";
import { color, ink, layout, type } from "../../styles/tokens";
import { makeProjector } from "../../utils/projection";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * SCENE 1 · 0–8 s — Opening + Earth reveal.
 * (Extends the validated pipeline-test composition: same mark, headline, telemetry panel, Earth lighting.)
 *  0.0–2.7  the mark draws on in a star field; the amber satellite travels its orbit
 *  2.7–4.0  the logo glides to the header while Earth rises out of the dark
 *  3.6–8.6  camera approaches the atmosphere; headline + telemetry; the Sun crests the limb
 */
export const OpeningScene: FC<SceneProps> = ({ offset }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = (offset + frame) / fps;
  const root = useRef<HTMLDivElement>(null);

  // ── logo choreography ─────────────────────────────────────────────
  const draw = progress(frame, sec(0.45), sec(1.7), ease.glide);
  const sat = progress(frame, sec(0.7), sec(3.0), ease.glide);
  const reveal = progress(frame, sec(1.5), sec(1.3), ease.cinematic);
  const move = progress(frame, sec(2.8), sec(1.4), ease.glide);
  const logoGlow = progress(frame, sec(0.5), sec(1.8)) * (1 - progress(frame, sec(3.0), sec(1.2)));
  const S0 = 2.7;
  const W = 246;
  const H = 60;
  const scale = lerp(S0, 1, move);
  // While the wordmark is still hidden, keep the MARK itself optically centred; slide as the letters resolve.
  const centred = width / 2 - (W * S0) / 2 + (1 - reveal) * (W / 2 - 30) * S0;
  const left = lerp(centred, layout.margin, move);
  const top = lerp(height / 2 - (H * S0) / 2, 64, move);

  // ── camera: dolly from far to the shared hero framing ─────────────
  const cam = progress(frame, sec(2.6), sec(4.7), ease.glide);
  const camPos: [number, number, number] = [lerp(0.9, 0, cam), lerp(1.1, 0, cam), lerp(11.5, 6, cam)];
  const exposure = progress(frame, sec(2.7), sec(1.9), ease.cinematic);

  // ── limb flare follows the sunward limb of the planet ──────────────
  const project = useMemo(() => makeProjector({ position: camPos, width, height }), [camPos[0], camPos[1], camPos[2], width, height]); // eslint-disable-line react-hooks/exhaustive-deps
  const [px, py, pz] = EARTH_HERO.position;
  const R = EARTH_HERO.radius;
  const limb = project([px - R * 0.74, py + R * 0.62, pz]);
  const flare = progress(frame, sec(4.9), sec(1.8), ease.cinematic) * 0.9;

  // ── telemetry: altitude falls as the camera approaches (illustrative) ──
  const altitude = Math.round(lerp(35786, 408, ease.glide(progress(frame, sec(2.8), sec(4.4), ease.linear))));

  useGsapTimeline(root, (tl) => {
    tl.from(".g-panel", { opacity: 0, y: 36, duration: 0.9, ease: "expo.out" }, 4.3);
    tl.from(".g-item", { opacity: 0, y: 18, duration: 0.7, ease: "expo.out", stagger: 0.1 }, 4.5);
  });

  return (
    <AbsoluteFill ref={root}>
      <Backdrop bloom={false} />

      {/* logo bloom */}
      <div
        style={{
          position: "absolute",
          left: width / 2 - 700,
          top: height / 2 - 420,
          width: 1400,
          height: 840,
          background: "radial-gradient(closest-side, rgba(77,163,255,0.34), rgba(77,163,255,0.08) 55%, rgba(77,163,255,0))",
          opacity: logoGlow,
        }}
      />

      <SpaceStage width={width} height={height} time={t} cameraPosition={camPos} stars={false}>
        <SkyDome gain={0.36 * progress(frame, sec(0.1), sec(1.6))} />
        <Stars time={t} seed={7} count={3600} radius={90} />
        <Stars time={t} seed={91} count={900} radius={38} size={1.5} />
        <Earth
          radius={EARTH_HERO.radius}
          position={EARTH_HERO.position}
          rotationY={earthSpin(t)}
          cloudShift={cloudShift(t)}
          exposure={exposure}
        />
      </SpaceStage>

      <SunFlare x={limb.x} y={limb.y} intensity={flare} />

      {/* logo: centre → header */}
      <div style={{ position: "absolute", left, top, width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
        <Wordmark size={60} draw={draw} satellite={sat} reveal={reveal} />
      </div>

      {/* headline (preserved from the validated pipeline test) */}
      <div style={{ position: "absolute", left: layout.margin, top: 330 }}>
        <div style={{ opacity: progress(frame, sec(3.7), sec(0.8)) }}>
          <Eyebrow tone="blue">ORBIT · Space exploration</Eyebrow>
        </div>
        <div style={{ height: 24 }} />
        <SplitReveal text="Explore Beyond" t={{ ...type.displayL, size: 104, stretch: 118 }} startSec={3.9} />
        <SplitReveal text="what you know." t={{ ...type.editorialXL, size: 128 }} color={color.blueBright} italic startSec={4.4} stagger={0.03} />
      </div>

      {/* telemetry */}
      <div className="g-panel" style={{ position: "absolute", right: layout.margin, top: 150, width: 380 }}>
        <GlassPanel tone="deep" radius={24} padding={26}>
          <div className="g-item"><Eyebrow tone="amber">Approach telemetry</Eyebrow></div>
          <div className="g-item" style={{ marginTop: 18, display: "flex", alignItems: "baseline", gap: 10 }}>
            <Text t={type.dataXL}>{altitude.toLocaleString("en-US")}</Text>
            <Text t={type.labelS} color={color.silverMuted} upper>km altitude</Text>
          </div>
          <div className="g-item" style={{ marginTop: 14 }}>
            <Text t={type.caption} color={ink.tertiary}>Low Earth orbit begins at the edge of the atmosphere, about 400 km above the surface.</Text>
          </div>
          <div className="g-item" style={{ marginTop: 18, display: "flex", gap: 10 }}>
            <Chip tone="blue" dot>Live</Chip>
            <SimulatedTag label="Illustrative approach" />
          </div>
        </GlassPanel>
      </div>
    </AbsoluteFill>
  );
};
