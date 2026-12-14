import type { Vec3 } from "../components/three/planets/TexturedPlanet";

/** The hero Earth framing — identical in the Opening and Home scenes so the circular reveal is seamless. */
export const EARTH_HERO = { position: [2.6, -2.35, 0] as Vec3, radius: 2.45 };
export const HERO_CAM: Vec3 = [0, 0, 6];

/** Continuous Earth spin & cloud drift as pure functions of GLOBAL time (seconds). */
export const earthSpin = (t: number): number => 3.2 + t * 0.07;
export const cloudShift = (t: number): number => t * 0.0035;

export type SceneProps = { /** global frame at which this scene's Sequence starts */ offset: number };
