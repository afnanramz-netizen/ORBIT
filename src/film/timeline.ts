/**
 * ORBIT film timeline — 90 s · 60 fps · 5,400 frames.
 *
 * Boundaries are the *nominal* scene changes. Each transition is centred on its boundary:
 * the outgoing scene stays alive for half the transition after the boundary, the incoming
 * scene starts half a transition before it. Total length is therefore exactly 5,400 frames.
 */
export const FPS = 60;
export const TOTAL_FRAMES = 5400;
const sec = (s: number) => Math.round(s * FPS);

export type FilmSceneId = "opening" | "home" | "solar" | "planets" | "missions" | "satellites" | "discoveries" | "closing";
export type TransitionKind = "circle" | "depth" | "fade";
export type Transition = { kind: TransitionKind; frames: number; origin?: [number, number] };

export const SCENE_ORDER: FilmSceneId[] = ["opening", "home", "solar", "planets", "missions", "satellites", "discoveries", "closing"];

/** Nominal boundaries in seconds: 0 · 8 · 20 · 35 · 50 · 62 · 73 · 83 · 90 */
export const BOUNDS = [0, 8, 20, 35, 50, 62, 73, 83, 90].map(sec);

/** transition i sits between scene i and scene i+1 */
export const TRANSITIONS: Transition[] = [
  { kind: "circle", frames: sec(1.2), origin: [1740, 790] }, // Earth limb → Home
  { kind: "depth", frames: sec(1.0) }, //                       Home → Solar system
  { kind: "circle", frames: sec(1.0), origin: [980, 560] }, //   selected Earth → Planet detail
  { kind: "depth", frames: sec(1.0) }, //                       Planets → Missions
  { kind: "circle", frames: sec(1.0), origin: [1180, 560] }, // Missions → Earth tracking
  { kind: "depth", frames: sec(1.0) }, //                       Tracking → Discoveries
  { kind: "fade", frames: sec(1.2) }, //                        Discoveries → Closing (through black)
];

export type SceneWindow = {
  id: FilmSceneId;
  index: number;
  /** nominal start / end (frames) */
  nominalFrom: number;
  nominalTo: number;
  /** actual Sequence window including transition overlap */
  from: number;
  duration: number;
  enter?: Transition;
  exit?: Transition;
};

export const SCENE_WINDOWS: SceneWindow[] = SCENE_ORDER.map((id, i) => {
  const enter = i > 0 ? TRANSITIONS[i - 1] : undefined;
  const exit = i < SCENE_ORDER.length - 1 ? TRANSITIONS[i] : undefined;
  const from = BOUNDS[i] - (enter ? enter.frames / 2 : 0);
  const to = BOUNDS[i + 1] + (exit ? exit.frames / 2 : 0);
  return { id, index: i, nominalFrom: BOUNDS[i], nominalTo: BOUNDS[i + 1], from, duration: to - from, enter, exit };
});

/** Seconds of local scene time at which the nominal scene start occurs (after the enter transition's first half). */
export const preRoll = (w: SceneWindow): number => (w.enter ? w.enter.frames / 2 : 0);
