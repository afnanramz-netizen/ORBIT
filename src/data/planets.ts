/** Planet facts (NASA planetary fact sheets, rounded). Distances are mean orbital distance. */
export type PlanetId = "mercury" | "venus" | "earth" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune";

export type PlanetFacts = {
  id: PlanetId;
  no: number;
  name: string;
  kind: string;
  au: number;
  distanceKm: string;
  period: string;
  diameter: string;
  day: string;
  /** visual world scale in the schematic solar system */
  orbitR: number;
  bodyR: number;
  phase: number;
  /** compressed orbital period (seconds per orbit) for the accelerated-time view */
  sim: number;
};

export const PLANETS: PlanetFacts[] = [
  { id: "mercury", no: 1, name: "Mercury", kind: "Terrestrial", au: 0.39, distanceKm: "57.9 M km", period: "88 days", diameter: "4,879 km", day: "58.6 d", orbitR: 1.35, bodyR: 0.075, phase: 0.6, sim: 5 },
  { id: "venus", no: 2, name: "Venus", kind: "Terrestrial", au: 0.72, distanceKm: "108 M km", period: "225 days", diameter: "12,104 km", day: "243 d", orbitR: 2.0, bodyR: 0.13, phase: 2.4, sim: 8 },
  { id: "earth", no: 3, name: "Earth", kind: "Terrestrial · home", au: 1.0, distanceKm: "149.6 M km", period: "365.25 days", diameter: "12,756 km", day: "24 h", orbitR: 2.75, bodyR: 0.145, phase: 3.9, sim: 12 },
  { id: "mars", no: 4, name: "Mars", kind: "Terrestrial", au: 1.52, distanceKm: "227.9 M km", period: "687 days", diameter: "6,779 km", day: "24 h 39 m", orbitR: 3.6, bodyR: 0.105, phase: 5.2, sim: 18 },
  { id: "jupiter", no: 5, name: "Jupiter", kind: "Gas giant", au: 5.2, distanceKm: "778.5 M km", period: "11.86 years", diameter: "142,984 km", day: "9 h 56 m", orbitR: 5.4, bodyR: 0.44, phase: 1.1, sim: 30 },
  { id: "saturn", no: 6, name: "Saturn", kind: "Gas giant · ringed", au: 9.58, distanceKm: "1.43 B km", period: "29.46 years", diameter: "120,536 km", day: "≈ 10.6 h", orbitR: 7.1, bodyR: 0.37, phase: 4.2, sim: 46 },
  { id: "uranus", no: 7, name: "Uranus", kind: "Ice giant", au: 19.2, distanceKm: "2.87 B km", period: "84 years", diameter: "51,118 km", day: "17 h 14 m", orbitR: 8.6, bodyR: 0.22, phase: 2.0, sim: 64 },
  { id: "neptune", no: 8, name: "Neptune", kind: "Ice giant", au: 30.07, distanceKm: "4.50 B km", period: "164.8 years", diameter: "49,528 km", day: "16 h 6 m", orbitR: 9.9, bodyR: 0.21, phase: 5.7, sim: 84 },
];

export const planet = (id: PlanetId): PlanetFacts => PLANETS.find((p) => p.id === id)!;

/** Position in the schematic solar system at global time `t` (seconds). Orbits lie in the XZ plane. */
export const planetPosition = (p: PlanetFacts, t: number): [number, number, number] => {
  const a = p.phase + (t / p.sim) * Math.PI * 2;
  return [Math.cos(a) * p.orbitR, 0, Math.sin(a) * p.orbitR];
};
