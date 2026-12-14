/**
 * ILLUSTRATIVE missions — fictional programmes created for this film. Nothing here is a real mission,
 * schedule or specification, and the on-screen UI labels it as such.
 */
export type Mission = {
  id: string;
  name: string;
  kind: string;
  phase: string;
  progress: number;
  eta: string;
  tone: "blue" | "amber" | "neutral";
};

export const MISSIONS: Mission[] = [
  { id: "meridian", name: "Meridian-1", kind: "Outer-planet orbiter", phase: "Pre-launch", progress: 0.62, eta: "Launch in 12 d", tone: "amber" },
  { id: "lantern", name: "Lantern", kind: "Lunar surface relay", phase: "In cruise", progress: 0.78, eta: "Arrival in 41 d", tone: "blue" },
  { id: "halcyon", name: "Halcyon", kind: "Sample-return study", phase: "Concept", progress: 0.24, eta: "Review in 6 mo", tone: "neutral" },
];

export const PROFILE = [
  { t: "L+0", label: "Launch" },
  { t: "L+2 d", label: "Earth departure" },
  { t: "L+4.2 y", label: "Cruise & flyby" },
  { t: "L+5.4 y", label: "Orbit insertion" },
  { t: "L+5.9 y", label: "Science phase" },
];
