/**
 * SIMULATED orbits. Class names and orbital parameters are nominal values for well-known orbit types;
 * positions are computed, not tracked — the UI says so. Altitudes are exaggerated on screen.
 */
export type Sat = {
  id: string;
  name: string;
  cls: "LEO" | "MEO" | "GEO";
  altKm: number;
  incDeg: number;
  /** on-screen orbit radius as a multiple of the globe radius (exaggerated) */
  rScene: number;
  raan: number;
  phase: number;
  /** seconds per displayed revolution */
  sim: number;
  note: string;
};

export const MU = 398600.4418; // km³/s²
export const R_EARTH = 6378.137; // km

export const SATS: Sat[] = [
  { id: "iss", name: "ISS (ZARYA)", cls: "LEO", altKm: 408, incDeg: 51.6, rScene: 1.13, raan: 0.5, phase: 0.4, sim: 17, note: "Crewed research station" },
  { id: "terra", name: "Terra", cls: "LEO", altKm: 705, incDeg: 98.2, rScene: 1.2, raan: 2.4, phase: 2.2, sim: 21, note: "Earth-observation" },
  { id: "gps", name: "GPS · NAVSTAR", cls: "MEO", altKm: 20200, incDeg: 55, rScene: 1.42, raan: 4.0, phase: 1.1, sim: 32, note: "Navigation" },
  { id: "goes", name: "GOES · weather", cls: "GEO", altKm: 35786, incDeg: 0.2, rScene: 1.62, raan: 0, phase: 3.4, sim: 44, note: "Geostationary weather" },
];

export const orbitStats = (altKm: number, incDeg: number) => {
  const a = R_EARTH + altKm;
  const v = Math.sqrt(MU / a); // km/s, circular
  const period = (2 * Math.PI * Math.sqrt((a * a * a) / MU)) / 60; // minutes
  return { velocity: v, periodMin: period, incDeg };
};

export const fmtPeriod = (min: number) => (min >= 120 ? `${Math.floor(min / 60)} h ${Math.round(min % 60)} m` : `${min.toFixed(1)} min`);

/** Walker-style constellation shells for the ambient swarm (purely decorative, simulated). */
export const SHELLS = [
  { n: 44, inc: 53, r: 1.16, raan: 0.2, sim: 19 },
  { n: 44, inc: 53, r: 1.16, raan: 1.4, sim: 19 },
  { n: 44, inc: 53, r: 1.16, raan: 2.6, sim: 19 },
  { n: 44, inc: 53, r: 1.16, raan: 3.8, sim: 19 },
  { n: 44, inc: 53, r: 1.16, raan: 5.0, sim: 19 },
  { n: 40, inc: 70, r: 1.19, raan: 0.9, sim: 20 },
  { n: 40, inc: 70, r: 1.19, raan: 3.1, sim: 20 },
  { n: 36, inc: 97.6, r: 1.22, raan: 1.9, sim: 22 },
  { n: 36, inc: 97.6, r: 1.22, raan: 4.4, sim: 22 },
  { n: 30, inc: 43, r: 1.14, raan: 2.0, sim: 18 },
];
