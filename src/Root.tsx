import type { FC } from "react";
import { Composition, Still } from "remotion";
import { OrbitFilm } from "./film/OrbitFilm";
import { TOTAL_FRAMES } from "./film/timeline";
import { PlanetLab } from "./scenes/DesignBoards/PlanetLab";
import { PipelineTest } from "./scenes/DesignBoards/PipelineTest";
import { DirectionBoard } from "./scenes/DesignBoards/DirectionBoard";
import { StoryboardBoard } from "./scenes/DesignBoards/StoryboardBoard";
import { SystemBoard } from "./scenes/DesignBoards/SystemBoard";
import { loadOrbitFonts } from "./styles/fonts";
import { VIDEO } from "./styles/tokens";

loadOrbitFonts();

export const RemotionRoot: FC = () => (
  <>
    {/* THE FILM — 90 s · 1920×1080 · 60 fps · 5,400 frames */}
    <Composition id="ORBIT-Film" component={OrbitFilm} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={TOTAL_FRAMES} />

    {/* Phase 1 — design direction boards (stills) */}
    <Still id="Board-Direction" component={DirectionBoard} width={VIDEO.width} height={VIDEO.height} />
    <Still id="Board-System" component={SystemBoard} width={VIDEO.width} height={VIDEO.height} />
    <Still id="Board-Storyboard" component={StoryboardBoard} width={VIDEO.width} height={VIDEO.height} />

    <Still id="Lab-Planets" component={PlanetLab} width={VIDEO.width} height={VIDEO.height} />

    {/* Phase 1 — render pipeline proof (3 s, 60 fps) */}
    <Composition id="PipelineTest" component={PipelineTest} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={180} />
  </>
);
