import type { FC } from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { FilmFinish } from "../components/transitions/FilmFinish";
import { SceneLayer } from "../components/transitions/SceneLayer";
import { HomeScene } from "../scenes/Home/HomeScene";
import { ClosingScene } from "../scenes/Closing/ClosingScene";
import { DiscoveriesScene } from "../scenes/Discoveries/DiscoveriesScene";
import { SatellitesScene } from "../scenes/Satellites/SatellitesScene";
import { MissionsScene } from "../scenes/Missions/MissionsScene";
import { PlanetsScene } from "../scenes/Planets/PlanetsScene";
import { SolarScene } from "../scenes/SolarSystem/SolarScene";
import { OpeningScene } from "../scenes/Opening/OpeningScene";
import { SCENE_WINDOWS, type FilmSceneId } from "./timeline";
import type { SceneProps } from "./shared";

const SCENES: Record<FilmSceneId, FC<SceneProps>> = {
  opening: OpeningScene,
  home: HomeScene,
  solar: SolarScene,
  planets: PlanetsScene,
  missions: MissionsScene,
  satellites: SatellitesScene,
  discoveries: DiscoveriesScene,
  closing: ClosingScene,
};

/** ORBIT — the complete 90 s film. Scenes are overlapping <Sequence>s; later scenes stack on top. */
export const OrbitFilm: FC = () => (
  <AbsoluteFill style={{ background: "#02040A" }}>
    {SCENE_WINDOWS.map((w) => {
      const Scene = SCENES[w.id];
      return (
        <Sequence key={w.id} from={w.from} durationInFrames={w.duration} name={`${w.index + 1} · ${w.id}`}>
          <SceneLayer enter={w.enter} exit={w.exit}>
            <Scene offset={w.from} />
          </SceneLayer>
        </Sequence>
      );
    })}
    <FilmFinish />
  </AbsoluteFill>
);
