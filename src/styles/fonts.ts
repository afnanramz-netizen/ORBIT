import { continueRender, delayRender, staticFile } from "remotion";

/**
 * Self-hosted fonts (SIL OFL — see public/fonts/licenses).
 * Loaded through the FontFace API and gated with delayRender, so no frame is
 * ever captured before every face is ready. No network access at render time.
 */
const FACES: { family: string; file: string; descriptors: FontFaceDescriptors }[] = [
  {
    family: "Orbit Display", // Archivo — variable weight 100–900, width 62–125
    file: "fonts/archivo-latin-wdth-normal.woff2",
    descriptors: { weight: "100 900", stretch: "62% 125%", style: "normal" },
  },
  {
    family: "Orbit UI", // Geist — variable weight
    file: "fonts/geist-latin-wght-normal.woff2",
    descriptors: { weight: "100 900", style: "normal" },
  },
  {
    family: "Orbit Mono", // Geist Mono — variable weight
    file: "fonts/geist-mono-latin-wght-normal.woff2",
    descriptors: { weight: "100 900", style: "normal" },
  },
  {
    family: "Orbit Editorial", // Instrument Serif
    file: "fonts/instrument-serif-latin-400-normal.woff2",
    descriptors: { weight: "400", style: "normal" },
  },
  {
    family: "Orbit Editorial",
    file: "fonts/instrument-serif-latin-400-italic.woff2",
    descriptors: { weight: "400", style: "italic" },
  },
];

let started = false;

export const loadOrbitFonts = (): void => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Loading ORBIT fonts");
  Promise.all(
    FACES.map(async ({ family, file, descriptors }) => {
      const face = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, descriptors);
      await face.load();
      document.fonts.add(face);
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      throw new Error(`ORBIT font load failed: ${String(err)}`);
    });
};
