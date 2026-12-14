import { useMemo, type FC } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { mulberry32 } from "../../utils/seeded";

/**
 * Final-grade layer: soft vignette + a deterministic fine-grain overlay.
 * The grain dithers the 8-bit encode so deep-navy gradients don't band, and gives the
 * CG a photographic texture. Grain tile is seeded; its offset is a pure function of the frame.
 */
const makeGrainTile = (): string => {
  if (typeof document === "undefined") return "";
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const rnd = mulberry32(1337);
  for (let i = 0; i < size * size; i++) {
    const v = 110 + Math.floor(rnd() * 70);
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL("image/png");
};

export const FilmFinish: FC<{ grain?: number; vignette?: number }> = ({ grain = 0.085, vignette = 0.55 }) => {
  const frame = useCurrentFrame();
  const tile = useMemo(makeGrainTile, []);
  const r = mulberry32(frame * 7919 + 13);
  const ox = Math.floor(r() * 256);
  const oy = Math.floor(r() * 256);
  return (
    <>
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(120% 120% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vignette}) 100%)`,
        }}
      />
      {tile ? (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            backgroundImage: `url(${tile})`,
            backgroundSize: "256px 256px",
            backgroundPosition: `${ox}px ${oy}px`,
            mixBlendMode: "overlay",
            opacity: grain,
          }}
        />
      ) : null}
    </>
  );
};
