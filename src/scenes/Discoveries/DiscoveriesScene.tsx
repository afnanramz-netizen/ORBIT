import { ThreeCanvas } from "@remotion/three";
import type { FC } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AppHeader } from "../../components/interface/AppHeader";
import { DataRow } from "../../components/interface/charts";
import { SimulatedTag } from "../../components/interface/Chip";
import { GlassPanel } from "../../components/interface/GlassPanel";
import { Galaxy } from "../../components/three/Galaxy";
import { SkyDome } from "../../components/three/SkyDome";
import { SpaceStage } from "../../components/three/SpaceStage";
import { Stars } from "../../components/three/Stars";
import { Glow } from "../../components/three/Sun";
import { Eyebrow } from "../../components/typography/Eyebrow";
import { Text } from "../../components/typography/Text";
import { DISCOVERIES } from "../../data/discoveries";
import type { SceneProps } from "../../film/shared";
import { ease } from "../../motion/easing";
import { p01, rise } from "../../motion/reveal";
import { Backdrop } from "../../styles/Backdrop";
import { color, ink, layout, line, type } from "../../styles/tokens";

/** Seconds (since nominal start) at which each discovery takes the stage. */
const STARTS = [0, 3.0, 5.6, 8.0];
const HERO_W = 1380;
const TILE = { w: 168, h: 96, gap: 14, x: layout.margin, y: 904 };
const tileCenter = (i: number): [number, number] => [TILE.x + i * (TILE.w + TILE.gap) + TILE.w / 2, TILE.y + TILE.h / 2];

const fit: Record<string, { w: number; h: number; ox: number; oy: number }> = {
  pillars: { w: 1480, h: 1544, ox: -50, oy: -330 },
  orion: { w: 1480, h: 1480, ox: -50, oy: -200 },
  whirlpool: { w: 1560, h: 1083, ox: -90, oy: -10 },
  andromeda: { w: 1640, h: 1077, ox: -130, oy: -4 },
};

/** SCENE 7 · 73–83 s — deep-space discoveries as an editorial spread. */
export const DiscoveriesScene: FC<SceneProps> = ({ offset }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const g = (offset + frame) / fps;
  const tl = t - 0.5;

  let k = 0;
  STARTS.forEach((s, i) => { if (tl >= s) k = i; });
  const d = DISCOVERIES[k];
  const kStart = STARTS[k] + 0.5; // scene-local
  const swap = p01(frame, kStart, 0.9, ease.glide);

  const maxR = Math.hypot(HERO_W, height) * 1.05;

  return (
    <AbsoluteFill>
      <Backdrop bloom={false} />
      <SpaceStage width={width} height={height} time={g} cameraPosition={[0, 0, 6]} stars={false}>
        <SkyDome gain={0.22} />
        <Stars time={g} seed={7} count={3600} radius={90} />
      </SpaceStage>

      {/* hero photography — each frame of the story is a circular reveal born at its thumbnail */}
      <div style={{ position: "absolute", left: 0, top: 0, width: HERO_W, height, overflow: "hidden", WebkitMaskImage: "linear-gradient(90deg, #000 72%, transparent 100%)", maskImage: "linear-gradient(90deg, #000 72%, transparent 100%)" }}>
        {DISCOVERIES.map((item, i) => {
          if (i > k) return null;
          const f = fit[item.id];
          const startSec = STARTS[i] + 0.5;
          const local = (frame - startSec * fps) / fps; // seconds since this image began
          const reveal = i === 0 ? 1 : p01(frame, startSec, 1.15, ease.reveal);
          const [cx, cy] = tileCenter(i);
          const zoom = 1.03 + Math.max(0, local) * 0.014;
          const clip = i === 0 ? undefined : `circle(${(reveal * maxR).toFixed(1)}px at ${cx}px ${cy}px)`;
          return (
            <div key={item.id} style={{ position: "absolute", inset: 0, clipPath: clip, opacity: i === 0 ? Math.min(1, t / 0.8) : 1 }}>
              <Img src={staticFile(item.image)} style={{ position: "absolute", left: f.ox - Math.max(0, local) * 5, top: f.oy + Math.max(0, local) * 3, width: f.w, height: f.h, transform: `scale(${zoom})`, transformOrigin: "50% 40%", filter: "saturate(1.08) contrast(1.04)" }} />
            </div>
          );
        })}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(2,4,10,0.7) 0%, rgba(2,4,10,0) 22%, rgba(2,4,10,0) 62%, rgba(2,4,10,0.86) 100%)" }} />
      </div>

      <AppHeader active={5} />

      {/* object registration marks */}
      <div style={{ position: "absolute", left: layout.margin, top: 176, ...rise(frame, 0.9) }}>
        <div style={{ opacity: 0.35 + 0.65 * swap }}>
          <Eyebrow tone="white">{d.kind}</Eyebrow>
          <Text t={{ ...type.labelS, size: 10 }} color={ink.tertiary} upper style={{ marginTop: 8, marginLeft: 30 }}>{d.coords}</Text>
        </div>
      </div>

      {/* right — editorial column */}
      <div style={{ position: "absolute", left: 1436, top: 168, width: 388 }}>
        <div style={rise(frame, 0.8)}><Eyebrow tone="blue">07 — Discoveries</Eyebrow></div>
        <div style={{ position: "relative", marginTop: 24, height: 206 }}>
          {DISCOVERIES.map((item, i) => {
            const startSec = STARTS[i] + 0.5;
            const inP = p01(frame, startSec + 0.35, 0.9);
            const endSec = i + 1 < STARTS.length ? STARTS[i + 1] + 0.5 : 99;
            const outP = p01(frame, endSec, 0.5, ease.linear);
            const vis = Math.min(i === 0 ? p01(frame, 1.0, 0.9) : inP, 1 - outP);
            if (vis <= 0.001) return null;
            return (
              <div key={item.id} style={{ position: "absolute", inset: 0, opacity: vis, transform: `translateY(${(1 - vis) * 20}px)`, filter: vis < 0.98 ? `blur(${(1 - vis) * 6}px)` : undefined }}>
                <Text t={{ ...type.editorialXL, size: 62, lh: 1.02 }} italic={false}>{item.headline}</Text>
              </div>
            );
          })}
        </div>
        <div style={{ position: "relative", height: 118 }}>
          {DISCOVERIES.map((item, i) => {
            const startSec = STARTS[i] + 0.5;
            const inP = p01(frame, startSec + 0.55, 0.8);
            const endSec = i + 1 < STARTS.length ? STARTS[i + 1] + 0.5 : 99;
            const vis = Math.min(i === 0 ? p01(frame, 1.4, 0.9) : inP, 1 - p01(frame, endSec, 0.4, ease.linear));
            if (vis <= 0.001) return null;
            return (
              <div key={item.id} style={{ position: "absolute", inset: 0, opacity: vis }}>
                <Text t={{ ...type.body, size: 19 }} color={ink.secondary}>{item.blurb}</Text>
              </div>
            );
          })}
        </div>
        <GlassPanel tone="deep" radius={22} padding="12px 22px" style={{ marginTop: 6, ...rise(frame, 1.6) }}>
          <div style={{ opacity: 0.4 + 0.6 * swap }}>
            <DataRow label="Distance" value={d.distance} accent />
            <DataRow label="Observed by" value={d.instrument.replace(" Space Telescope", "")} />
            <div style={{ borderBottom: "none" }}><DataRow label="Image" value={d.year || "Ground-based"} /></div>
          </div>
        </GlassPanel>
        <Text t={{ ...type.labelS, size: 10 }} color={ink.tertiary} upper style={{ marginTop: 14, lineHeight: 1.7, opacity: 0.4 + 0.6 * swap }}>Credit · {d.credit}</Text>
      </div>

      {/* thumbnail rail */}
      <div style={{ position: "absolute", left: TILE.x, top: TILE.y, display: "flex", gap: TILE.gap, ...rise(frame, 1.4) }}>
        {DISCOVERIES.map((item, i) => {
          const on = i === k;
          const startSec = STARTS[i] + 0.5;
          const endSec = i + 1 < STARTS.length ? STARTS[i + 1] + 0.5 : 10.6;
          const fill = on ? Math.min(1, Math.max(0, (t - startSec) / (endSec - startSec))) : i < k ? 1 : 0;
          return (
            <div key={item.id} style={{ width: TILE.w }}>
              <div style={{ position: "relative", width: TILE.w, height: TILE.h, borderRadius: 14, overflow: "hidden", boxShadow: on ? `0 0 0 1.5px ${color.white}, 0 14px 40px -12px rgba(143,203,255,0.5)` : `0 0 0 1px ${line.soft}`, opacity: on ? 1 : 0.62 }}>
                <Img src={staticFile(item.image)} style={{ position: "absolute", left: "50%", top: "50%", width: 260, height: "auto", transform: "translate(-50%,-50%)" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(2,4,10,0) 40%, rgba(2,4,10,0.8) 100%)" }} />
                <div style={{ position: "absolute", left: 10, bottom: 8 }}><Text t={{ ...type.labelS, size: 9 }} color={color.white} upper>{item.name.split(" ")[0] === "Pillars" ? "Pillars" : item.name.split(" ")[0]}</Text></div>
              </div>
              <div style={{ height: 2, borderRadius: 2, background: "rgba(190,215,255,0.14)", marginTop: 8, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${fill * 100}%`, background: color.blueBright, boxShadow: on ? "0 0 8px rgba(143,203,255,0.9)" : undefined }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* illustrative galaxy map */}
      <div style={{ position: "absolute", left: 1436, top: 790, ...rise(frame, 2.2) }}>
        <GlassPanel tone="deep" radius={999} padding={0} style={{ width: 196, height: 196, overflow: "hidden" }}>
          <div style={{ position: "relative", width: 196, height: 196, borderRadius: 196, overflow: "hidden" }}>
            <ThreeCanvas width={196} height={196} camera={{ position: [0, 4.4, 5.2], fov: 32, near: 0.1, far: 100 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
              <Galaxy radius={2.2} spin={g * 0.09} count={36000} />
              <group rotation={[0, g * 0.09, 0]}>
                <Glow position={[Math.cos(0.9) * 1.15, 0.02, Math.sin(0.9) * 1.15]} size={0.5} color="#F2B462" />
              </group>
            </ThreeCanvas>
          </div>
        </GlassPanel>
        <div style={{ position: "absolute", left: 214, top: 18, width: 176 }}>
          <Eyebrow tone="amber" tick={false}>You are here</Eyebrow>
          <Text t={type.caption} color={ink.secondary} style={{ marginTop: 8 }}>The Sun sits about 26,000 light-years from the galactic centre.</Text>
          <div style={{ marginTop: 12 }}><SimulatedTag label="Illustrative render" /></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
