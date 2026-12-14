import { useMemo, type FC } from "react";
import * as THREE from "three";
import { lighting } from "../../../styles/tokens";
import { useTexture } from "../../../utils/textures";
import { Atmosphere } from "../Atmosphere";
import { planetFragment, planetVertex, ringFragment, ringVertex } from "./shaders";

export type Vec3 = [number, number, number];

export type AtmoSpec = {
  /** On-disc limb colour (linear). */
  color?: Vec3;
  /** On-disc scatter amount. */
  amount?: number;
  /** Fresnel exponent — higher = thinner limb line. */
  power?: number;
  /** Outer glow shell (set false for none). */
  shell?: false | { size?: number; strength?: number; inner?: Vec3; outer?: Vec3; power?: number };
};

export type RingSpec = { inner: number; outer: number; tex: string };

export type TexturedPlanetProps = {
  map: string;
  night?: string;
  clouds?: string;
  spec?: string;
  ring?: RingSpec;
  radius?: number;
  position?: Vec3;
  /** Spin around the planet's own axis (radians). */
  rotationY?: number;
  /** Axial tilt: [about X, about Z] in radians. */
  tilt?: [number, number];
  sun?: readonly [number, number, number];
  cloudShift?: number;
  nightAmt?: number;
  specAmt?: number;
  wrap?: number;
  sunPower?: number;
  limbDark?: number;
  exposure?: number;
  atmo?: AtmoSpec | false;
  segments?: number;
};

const EARTH_ATMO: AtmoSpec = { color: [0.1, 0.32, 0.95], amount: 1, power: 4.2, shell: { size: 1.07, strength: 0.95 } };

/**
 * Photographic planet: albedo (+ optional night lights, drifting clouds, ocean glint, rings)
 * lit by the film's single Sun, with a thin Rayleigh limb and an amber twilight band.
 */
export const TexturedPlanet: FC<TexturedPlanetProps> = ({
  map,
  night,
  clouds,
  spec,
  ring,
  radius = 1,
  position = [0, 0, 0],
  rotationY = 0,
  tilt = [0, 0.41],
  sun = lighting.sunDirection,
  cloudShift = 0,
  nightAmt = 1.0,
  specAmt = 0.4,
  wrap = 0.08,
  sunPower = 1.55,
  limbDark = 0,
  exposure = 1,
  atmo = EARTH_ATMO,
  segments = 160,
}) => {
  const tMap = useTexture(map);
  const tNight = useTexture(night);
  const tClouds = useTexture(clouds, { srgb: false });
  const tSpec = useTexture(spec, { srgb: false });
  const tRing = useTexture(ring?.tex);

  const ringN = useMemo(() => new THREE.Vector3(0, 1, 0).applyEuler(new THREE.Euler(tilt[0], 0, tilt[1])), [tilt[0], tilt[1]]); // eslint-disable-line react-hooks/exhaustive-deps

  const ready = !!tMap && (!night || !!tNight) && (!clouds || !!tClouds) && (!spec || !!tSpec) && (!ring || !!tRing);

  const material = useMemo(() => {
    if (!ready || !tMap) return null;
    const a = atmo || {};
    const defines: Record<string, number> = {};
    if (tNight) defines.HAS_NIGHT = 1;
    if (tClouds) defines.HAS_CLOUDS = 1;
    if (tSpec) defines.HAS_SPEC = 1;
    if (tRing) defines.HAS_RING = 1;
    return new THREE.ShaderMaterial({
      vertexShader: planetVertex,
      fragmentShader: planetFragment,
      defines,
      uniforms: {
        uMap: { value: tMap },
        uNight: { value: tNight },
        uClouds: { value: tClouds },
        uSpec: { value: tSpec },
        uRingTex: { value: tRing },
        uRingN: { value: ringN.clone() },
        uRingIn: { value: ring?.inner ?? 0 },
        uRingOut: { value: ring?.outer ?? 0 },
        uSun: { value: new THREE.Vector3(...sun).normalize() },
        uSunPower: { value: sunPower },
        uWrap: { value: wrap },
        uAtmo: { value: new THREE.Vector3(...(a.color ?? EARTH_ATMO.color!)) },
        uAtmoAmt: { value: atmo ? (a.amount ?? 1) : 0 },
        uAtmoPow: { value: a.power ?? 4.2 },
        uCloudShift: { value: 0 },
        uNightAmt: { value: nightAmt },
        uSpecAmt: { value: specAmt },
        uExposure: { value: 1 },
        uLimbDark: { value: limbDark },
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, tMap, tNight, tClouds, tSpec, tRing, ringN]);

  const ringMaterial = useMemo(() => {
    if (!tRing || !ring) return null;
    return new THREE.ShaderMaterial({
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      uniforms: {
        uRingTex: { value: tRing },
        uSun: { value: new THREE.Vector3(...sun).normalize() },
        uCenter: { value: new THREE.Vector3(...position) },
        uRadius: { value: radius },
        uRingN: { value: ringN.clone() },
        uExposure: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tRing, ringN]);

  const ringGeometry = useMemo(() => {
    if (!ring) return null;
    const g = new THREE.RingGeometry(ring.inner, ring.outer, 256, 4);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getY(i));
      uv.setXY(i, (r - ring.inner) / (ring.outer - ring.inner), 0.5);
    }
    g.rotateX(-Math.PI / 2); // lie in the equatorial plane, normal +Y
    return g;
  }, [ring?.inner, ring?.outer]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!material) return null;

  // per-render uniforms (deterministic)
  material.uniforms.uSun.value.set(sun[0], sun[1], sun[2]).normalize();
  material.uniforms.uCloudShift.value = cloudShift;
  material.uniforms.uExposure.value = exposure;
  material.uniforms.uNightAmt.value = nightAmt;
  if (ringMaterial) {
    ringMaterial.uniforms.uSun.value.set(sun[0], sun[1], sun[2]).normalize();
    ringMaterial.uniforms.uExposure.value = exposure;
    ringMaterial.uniforms.uCenter.value.set(...position);
    ringMaterial.uniforms.uRadius.value = radius;
  }

  const shell = atmo && atmo.shell !== false ? { size: 1.07, strength: 0.95, ...(atmo.shell ?? {}) } : null;

  return (
    <group position={position}>
      <group rotation={[tilt[0], 0, tilt[1]]}>
        <mesh rotation={[0, rotationY, 0]} scale={radius} material={material}>
          <sphereGeometry args={[1, segments, segments]} />
        </mesh>
        {ring && ringGeometry && ringMaterial ? (
          <mesh scale={radius} geometry={ringGeometry} material={ringMaterial} renderOrder={2} />
        ) : null}
      </group>
      {shell ? (
        <Atmosphere
          planetRadius={radius}
          shell={shell.size}
          strength={shell.strength * exposure}
          sun={sun}
          inner={(shell as { inner?: Vec3 }).inner}
          outer={(shell as { outer?: Vec3 }).outer}
          power={(shell as { power?: number }).power}
        />
      ) : null}
    </group>
  );
};

/* ───────── Ready-made, correctly-tuned planets ───────── */

type PlanetCommon = Omit<TexturedPlanetProps, "map" | "night" | "clouds" | "spec" | "ring" | "atmo">;

export const Earth: FC<PlanetCommon> = (p) => (
  <TexturedPlanet
    map="textures/earth_day_8k.jpg"
    night="textures/earth_night_4k.jpg"
    clouds="textures/earth_clouds_4k.jpg"
    spec="textures/earth_specular_2k.jpg"
    atmo={EARTH_ATMO}
    {...p}
  />
);

export const Mars: FC<PlanetCommon> = (p) => (
  <TexturedPlanet
    map="textures/mars_4k.jpg"
    tilt={[0, 0.44]}
    wrap={0.05}
    atmo={{ color: [0.55, 0.32, 0.2], amount: 0.55, power: 4.6, shell: { size: 1.035, strength: 0.5, inner: [0.9, 0.62, 0.45], outer: [0.55, 0.28, 0.16], power: 3.0 } }}
    {...p}
  />
);

export const Jupiter: FC<PlanetCommon> = (p) => (
  <TexturedPlanet
    map="textures/jupiter_4k.jpg"
    tilt={[0, 0.05]}
    limbDark={0.7}
    wrap={0.04}
    atmo={{ color: [0.6, 0.5, 0.38], amount: 0.28, power: 3.6, shell: { size: 1.02, strength: 0.25, inner: [0.75, 0.62, 0.45], outer: [0.4, 0.3, 0.2], power: 3.0 } }}
    {...p}
  />
);

export const Saturn: FC<PlanetCommon> = (p) => (
  <TexturedPlanet
    map="textures/saturn_4k.jpg"
    ring={{ inner: 1.24, outer: 2.27, tex: "textures/saturn_ring_alpha.png" }}
    tilt={[0.42, 0.0]}
    limbDark={0.5}
    wrap={0.04}
    atmo={{ color: [0.7, 0.58, 0.38], amount: 0.22, power: 3.8, shell: { size: 1.02, strength: 0.2, inner: [0.8, 0.68, 0.45], outer: [0.45, 0.35, 0.2], power: 3.0 } }}
    {...p}
  />
);

export const Neptune: FC<PlanetCommon> = (p) => (
  <TexturedPlanet
    map="textures/neptune_2k.jpg"
    tilt={[0, 0.5]}
    limbDark={0.4}
    atmo={{ color: [0.1, 0.25, 0.9], amount: 0.5, power: 3.4, shell: { size: 1.04, strength: 0.5, inner: [0.3, 0.5, 1.0], outer: [0.08, 0.15, 0.8], power: 3.0 } }}
    {...p}
  />
);

export const Mercury: FC<PlanetCommon> = (p) => (
  <TexturedPlanet map="textures/moon_1k.jpg" tilt={[0, 0.0]} atmo={false} wrap={0.02} {...p} />
);

export const Venus: FC<PlanetCommon> = (p) => (
  <TexturedPlanet
    map="gen:venus"
    tilt={[0, 3.09]}
    limbDark={0.35}
    wrap={0.1}
    atmo={{ color: [0.75, 0.6, 0.3], amount: 0.7, power: 3.2, shell: { size: 1.05, strength: 0.7, inner: [0.95, 0.8, 0.5], outer: [0.6, 0.4, 0.15], power: 2.8 } }}
    {...p}
  />
);

export const Uranus: FC<PlanetCommon> = (p) => (
  <TexturedPlanet
    map="gen:uranus"
    tilt={[0, 1.7]}
    limbDark={0.3}
    atmo={{ color: [0.4, 0.75, 0.8], amount: 0.55, power: 3.4, shell: { size: 1.04, strength: 0.45, inner: [0.6, 0.9, 0.95], outer: [0.2, 0.5, 0.6], power: 3.0 } }}
    {...p}
  />
);
