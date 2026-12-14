/**
 * ORBIT storyboard — single source of truth for scene timing.
 * 82 seconds @ 60 fps = 4,920 frames. Scene durations INCLUDE their outgoing transition.
 */
export type SceneId =
  | "opening" | "earth" | "home" | "solar" | "planets" | "missions" | "satellites" | "discoveries" | "closing";

export type SceneSpec = {
  id: SceneId;
  no: number;
  name: string;
  start: number; // seconds
  dur: number; // seconds
  brief: string;
  camera: string;
  out: string; // outgoing transition
};

export const SCENES: SceneSpec[] = [
  {
    id: "opening", no: 1, name: "Opening", start: 0, dur: 7,
    brief: "ORBIT emerges from a dark, star-filled void. The mark draws on, one amber point travels its orbit, the wordmark resolves.",
    camera: "Slow push through star parallax", out: "Light bloom → Earth",
  },
  {
    id: "earth", no: 2, name: "Earth Reveal", start: 7, dur: 8,
    brief: "A photographic Earth rotates in deep space. The camera glides toward the limb as the Sun crests and the atmosphere ignites.",
    camera: "Dolly-in, 4.5 → 1.6 units, slight roll", out: "Circular reveal from limb",
  },
  {
    id: "home", no: 3, name: "Space Home", start: 15, dur: 9,
    brief: "Earth settles into the hero of the home screen. Nav, discoveries, stats and mission strip float in on staggered depth.",
    camera: "Layered parallax on glass panels", out: "Camera pull-back",
  },
  {
    id: "solar", no: 4, name: "Solar System", start: 24, dur: 10,
    brief: "The interface expands into an orbital map. Planets circle their drawn-on orbits while the selector rail and info panel resolve.",
    camera: "Pull-back, then tilted orbital orbit", out: "Depth push into planet",
  },
  {
    id: "planets", no: 5, name: "Planets", start: 34, dur: 16,
    brief: "Four chapters, four seconds each — Earth, Mars, Saturn, Jupiter — each with its own composition, facts and atmosphere.",
    camera: "Per-planet hero orbit", out: "Depth-based cross-dissolve",
  },
  {
    id: "missions", no: 6, name: "Missions", start: 50, dur: 8,
    brief: "Mission cards with spacecraft, progress rails and an upcoming-launch panel. Illustrative missions, labelled as such.",
    camera: "Spacecraft turntable + card stack", out: "Circular reveal",
  },
  {
    id: "satellites", no: 7, name: "Satellite Tracking", start: 58, dur: 8,
    brief: "A tracking console over a 3D Earth: orbital paths, altitude and speed readouts, animated charts — marked SIMULATED.",
    camera: "Orbiting camera, tracking shot", out: "Depth push",
  },
  {
    id: "discoveries", no: 8, name: "Cosmic Discoveries", start: 66, dur: 9,
    brief: "Editorial layouts: nebula, galaxy, deep field. Serif headlines, telescope credits, slow Ken Burns on the photography.",
    camera: "Slow lateral drift, parallax layers", out: "Fall to black",
  },
  {
    id: "closing", no: 9, name: "Closing", start: 75, dur: 7,
    brief: "Back to the void. The mark redraws, the tagline sets in editorial italic: Explore Beyond What You Know.",
    camera: "Static, locked-off, slow scale", out: "End",
  },
];

export const TOTAL_SECONDS = SCENES.reduce((s, sc) => Math.max(s, sc.start + sc.dur), 0); // 82
