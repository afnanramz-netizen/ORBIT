import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { FC } from "react";
import { SunFlare } from "../../components/interface/SunFlare";
import { SkyDome } from "../../components/three/SkyDome";
import { SpaceStage } from "../../components/three/SpaceStage";
import { Stars } from "../../components/three/Stars";
import { Earth } from "../../components/three/planets/TexturedPlanet";
import { Wordmark } from "../../components/typography/OrbitMark";
import { SplitReveal } from "../../components/typography/SplitReveal";
import { Text } from "../../components/typography/Text";
import { earthSpin, type SceneProps } from "../../film/shared";
import { ease, progress, sec } from "../../motion/easing";
import { p01 } from "../../motion/reveal";
import { Backdrop } from "../../styles/Backdrop";
import { color, ink, type } from "../../styles/tokens";
import { makeProjector } from "../../utils/projection";

/** SCENE 8 · 83–90 s — back to the void; the mark redraws; the tagline lands; fade to black. */
export const ClosingScene: FC<SceneProps> = ({ offset }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const g = (offset + frame) / fps;

  // the mark (centred, large) — begins once the fade-through-black has opened
  const draw = progress(frame, sec(0.9), sec(1.8), ease.glide);
  const sat = progress(frame, sec(1.1), sec(3.2), ease.glide);
  const reveal = progress(frame, sec(1.9), sec(1.4), ease.cinematic);
  const lift = progress(frame, sec(3.0), sec(1.3), ease.glide);

  const camPos: [number, number, number] = [0, -0.02 * t, 6 - 0.05 * t];
  const earthIn = p01(frame, 0.8, 2.4, ease.cinematic);
  const project = makeProjector({ position: camPos, width, height });
  const limb = project([-1.2, -1.28, 0]);

  const out = progress(frame, durationInFrames - sec(0.9), sec(0.9), ease.linear);

  return (
    <AbsoluteFill>
      <Backdrop bloom={false} />
      <SpaceStage width={width} height={height} time={g} cameraPosition={camPos} stars={false}>
        <SkyDome gain={0.3 * p01(frame, 0.6, 1.8)} />
        <Stars time={g} seed={7} count={3600} radius={90} />
        <Stars time={g} seed={13} count={900} radius={38} size={1.5} />
        <Earth radius={3.7} position={[0.4, -4.72, 0]} rotationY={earthSpin(g) + 0.3} cloudShift={g * 0.0035} sun={[-0.85, 0.32, 0.3]} exposure={earthIn * 0.95} />
      </SpaceStage>
      <SunFlare x={limb.x} y={limb.y} intensity={0.6 * earthIn} />

      {/* lock-up */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 232 - lift * 58, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: `scale(${2.1 - 0.35 * lift})`, transformOrigin: "50% 50%" }}>
          <Wordmark size={60} draw={draw} satellite={sat} reveal={reveal} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <SplitReveal text="Explore Beyond" t={{ ...type.displayL, size: 92, stretch: 120 }} startSec={3.25} stagger={0.045} />
        <div style={{ height: 4 }} />
        <SplitReveal text="What You Know." t={{ ...type.editorialXL, size: 128 }} color={color.blueBright} italic startSec={3.8} stagger={0.04} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: p01(frame, 5.3, 0.9, ease.linear) }}>
        <Text t={{ ...type.labelS, size: 10 }} color={ink.tertiary} upper style={{ textAlign: "center", lineHeight: 1.7 }}>
          Planet textures · Solar System Scope (CC BY 4.0) &nbsp;·&nbsp; Imagery · NASA, ESA, STScI &nbsp;·&nbsp; Andromeda · Adam Evans (CC BY 2.0)
        </Text>
        <Text t={{ ...type.labelS, size: 10 }} color={ink.quiet} upper>Missions, satellite positions and statistics are illustrative or simulated</Text>
      </div>
      <AbsoluteFill style={{ background: "#02040A", opacity: out, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
