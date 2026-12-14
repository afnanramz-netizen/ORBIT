import { useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { makeProceduralMap } from "./proceduralMaps";

/**
 * Deterministic texture loading for Remotion.
 * - Module-level cache: each file is decoded + uploaded once per browser tab.
 * - `useTexture` holds the frame (delayRender) until the image is ready, so a frame is
 *   never captured with a missing map.
 * - Equirectangular maps wrap in longitude and clamp at the poles.
 */
export type TexOpts = { srgb?: boolean };

const cache = new Map<string, THREE.Texture>();
const inflight = new Map<string, Promise<THREE.Texture>>();
const loader = new THREE.TextureLoader();
const keyOf = (path: string, o: TexOpts) => `${path}|${o.srgb === false ? "lin" : "srgb"}`;

export const loadTexture = (path: string, o: TexOpts = {}): Promise<THREE.Texture> => {
  const k = keyOf(path, o);
  const hit = cache.get(k);
  if (hit) return Promise.resolve(hit);
  const pending = inflight.get(k);
  if (pending) return pending;
  if (path.startsWith("gen:")) {
    // procedural, seeded maps (no network)
    const t = makeProceduralMap(path.slice(4) as "venus" | "uranus");
    cache.set(k, t);
    return Promise.resolve(t);
  }
  const p = new Promise<THREE.Texture>((resolve, reject) => {
    loader.load(
      staticFile(path),
      (t) => {
        t.colorSpace = o.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
        t.anisotropy = 16;
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.ClampToEdgeWrapping;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
        t.generateMipmaps = true;
        t.needsUpdate = true;
        cache.set(k, t);
        resolve(t);
      },
      undefined,
      (err) => reject(new Error(`Texture failed to load: ${path} (${String(err)})`)),
    );
  });
  inflight.set(k, p);
  return p;
};

export const useTexture = (path: string | undefined, o: TexOpts = {}): THREE.Texture | null => {
  const k = path ? keyOf(path, o) : "";
  const [tex, setTex] = useState<THREE.Texture | null>(() => (path ? (cache.get(k) ?? null) : null));
  const [handle] = useState<number | null>(() =>
    path && !cache.has(k) ? delayRender(`texture ${path}`, { timeoutInMilliseconds: 180_000 }) : null,
  );
  const released = useRef(false);
  const advance = useThree((st) => st.advance);
  useEffect(() => {
    if (!path) return;
    let alive = true;
    loadTexture(path, o)
      .then((t) => {
        if (alive) setTex(t);
      })
      .catch((e) => {
        throw e;
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  // <ThreeCanvas> runs R3F with frameloop="never" and only draws when the frame number changes,
  // so a texture that arrives late must trigger its own draw. Release the held frame only
  // AFTER React has committed the textured mesh AND we have forced R3F to render it.
  useEffect(() => {
    if (tex && handle !== null && !released.current) {
      released.current = true;
      advance(performance.now());
      requestAnimationFrame(() => continueRender(handle));
    }
  }, [tex, handle, advance]);
  return tex;
};
