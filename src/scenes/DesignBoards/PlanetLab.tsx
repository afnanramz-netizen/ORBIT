import type { FC } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SpaceStage } from "../../components/three/SpaceStage";
import { Earth, Jupiter, Mars, Neptune, Saturn } from "../../components/three/planets/TexturedPlanet";
import { Backdrop } from "../../styles/Backdrop";

/** Phase-3 look-dev sheet: every photographic planet under the single film Sun. */
export const PlanetLab: FC = () => {
  const { width, height } = useVideoConfig();
  const t = useCurrentFrame() / 60;
  return (
    <AbsoluteFill>
      <Backdrop bloom={false} />
      <SpaceStage width={width} height={height} time={t} cameraPosition={[0, 0, 18]}>
        <Earth radius={1.4} position={[-6.6, 0, 0]} rotationY={2.2} cloudShift={0.02} />
        <Mars radius={1.0} position={[-3.0, 0, 0]} rotationY={1.0} />
        <Saturn radius={1.15} position={[1.5, 0, 0]} rotationY={0.4} />
        <Jupiter radius={1.9} position={[6.2, 0, 0]} rotationY={3.3} />
        <Neptune radius={0.8} position={[-1.2, -3.6, 0]} rotationY={1} />
      </SpaceStage>
    </AbsoluteFill>
  );
};
