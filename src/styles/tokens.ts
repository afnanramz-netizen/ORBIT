/**
 * ORBIT design tokens — the single source of truth for every screen in the film.
 * All geometry is authored on a 1920x1080 canvas (render with --scale=2 for 4K).
 */

export const VIDEO = { width: 1920, height: 1080, fps: 60 } as const;

/* ─────────────────────────── COLOUR ─────────────────────────── */

export const color = {
  // Space — the ground. Never pure #000: a hair of blue keeps gradients alive.
  space: "#02040A",
  void: "#050A16",
  midnight: "#08122A",
  navy900: "#0B1A3A",
  navy800: "#10234B",
  navy700: "#183163",

  // Atmosphere — the single accent hue (205–212°). No purples, no magentas.
  blueDeep: "#1B5CC4",
  blue: "#4DA3FF",
  blueBright: "#8FCBFF",
  blueMist: "#C9E4FF",

  // Lunar silver — structural neutrals, slightly cool.
  silver: "#C9D2DE",
  silverMuted: "#8E9AAD",
  silverDim: "#566176",
  silverGhost: "#2B3548",

  // Soft white — type and highlights, never #FFF.
  white: "#F3F6FB",

  // Stellar amber — RESTRAINED. ≤3% of any frame: sun flare, live status,
  // one hero figure per screen, the satellite dot in the mark.
  amber: "#F2B462",
  amberDeep: "#C98A3A",
  amberGlow: "rgba(242,180,98,0.45)",
} as const;

/** Text opacity ladder over dark surfaces. */
export const ink = {
  primary: "rgba(243,246,251,1)",
  secondary: "rgba(243,246,251,0.72)",
  tertiary: "rgba(243,246,251,0.48)",
  quiet: "rgba(243,246,251,0.28)",
} as const;

/** Lines & fills over dark surfaces. */
export const line = {
  hair: "rgba(190,215,255,0.10)",
  soft: "rgba(190,215,255,0.16)",
  firm: "rgba(190,215,255,0.28)",
  highlight: "rgba(255,255,255,0.18)",
} as const;

/* ─────────────────────────── TYPE ─────────────────────────── */

export const font = {
  /** Archivo, variable width + weight. Expanded (wdth 112–125) for display. */
  display: '"Orbit Display", "Archivo", system-ui, sans-serif',
  /** Instrument Serif — editorial voice (Discoveries, tagline accents). */
  editorial: '"Orbit Editorial", "Instrument Serif", Georgia, serif',
  /** Geist — interface text. */
  ui: '"Orbit UI", "Geist", system-ui, sans-serif',
  /** Geist Mono — data, labels, coordinates. */
  mono: '"Orbit Mono", "Geist Mono", ui-monospace, monospace',
} as const;

export type TypeStyle = {
  family: string;
  size: number;
  weight: number;
  stretch: number; // font-stretch %, drives Archivo's width axis
  lh: number;
  track: string;
};
const defineTypes = <T extends Record<string, TypeStyle>>(t: T): T => t;

export const type = defineTypes({
  // Display (Archivo Expanded, light) — hero statements.
  displayXL: { family: font.display, size: 168, weight: 300, stretch: 122, lh: 0.92, track: "-0.035em" },
  displayL: { family: font.display, size: 112, weight: 300, stretch: 120, lh: 0.96, track: "-0.03em" },
  displayM: { family: font.display, size: 72, weight: 300, stretch: 118, lh: 1.0, track: "-0.025em" },
  // Headings
  h1: { family: font.display, size: 48, weight: 400, stretch: 112, lh: 1.05, track: "-0.02em" },
  h2: { family: font.display, size: 32, weight: 400, stretch: 108, lh: 1.1, track: "-0.015em" },
  h3: { family: font.ui, size: 24, weight: 500, stretch: 100, lh: 1.2, track: "-0.01em" },
  // Editorial (Instrument Serif)
  editorialXL: { family: font.editorial, size: 96, weight: 400, stretch: 100, lh: 1.0, track: "-0.02em" },
  editorialM: { family: font.editorial, size: 44, weight: 400, stretch: 100, lh: 1.1, track: "-0.01em" },
  // Body
  bodyL: { family: font.ui, size: 24, weight: 400, stretch: 100, lh: 1.5, track: "0em" },
  body: { family: font.ui, size: 18, weight: 400, stretch: 100, lh: 1.5, track: "0em" },
  caption: { family: font.ui, size: 15, weight: 400, stretch: 100, lh: 1.45, track: "0.005em" },
  // Data & labels (Geist Mono)
  dataXL: { family: font.display, size: 64, weight: 300, stretch: 112, lh: 1.0, track: "-0.02em" },
  dataL: { family: font.display, size: 40, weight: 300, stretch: 112, lh: 1.0, track: "-0.015em" },
  label: { family: font.mono, size: 13, weight: 500, stretch: 100, lh: 1.3, track: "0.16em" },
  labelS: { family: font.mono, size: 11, weight: 500, stretch: 100, lh: 1.3, track: "0.18em" },
});

/* ─────────────────────────── LAYOUT ─────────────────────────── */

export const layout = {
  margin: 96, // outer safe margin
  gutter: 24,
  columns: 12,
  baseline: 8,
  // Title-safe inset inside the margin for critical text.
  safe: 120,
} as const;

export const radius = { chip: 999, s: 12, m: 20, l: 28, xl: 40 } as const;

/* ─────────────────────────── MATERIALS ─────────────────────────── */

/**
 * Glass recipe — "smoked, lit from above". Three tones.
 * Always paired with a 1px gradient hairline (see GlassPanel) so edges catch light.
 */
export const glass = {
  default: {
    fill: "linear-gradient(165deg, rgba(150,190,255,0.10) 0%, rgba(16,30,62,0.46) 55%, rgba(8,16,36,0.58) 100%)",
    blur: 28,
  },
  deep: {
    fill: "linear-gradient(165deg, rgba(90,130,200,0.06) 0%, rgba(6,12,28,0.62) 60%, rgba(3,6,16,0.78) 100%)",
    blur: 32,
  },
  light: {
    fill: "linear-gradient(165deg, rgba(210,230,255,0.22) 0%, rgba(120,170,235,0.14) 50%, rgba(40,80,150,0.22) 100%)",
    blur: 24,
  },
} as const;

export const shadow = {
  panel: "0 40px 90px -30px rgba(0,0,0,0.65), 0 12px 30px -12px rgba(0,0,0,0.5)",
  glowBlue: "0 0 60px -10px rgba(77,163,255,0.45)",
  glowAmber: "0 0 50px -8px rgba(242,180,98,0.5)",
  inset: "inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -1px 0 rgba(0,0,0,0.25)",
} as const;

/* ─────────────────────────── LIGHTING (3D) ─────────────────────────── */

/**
 * One key light for the whole film: the Sun, low and to the upper-left of frame.
 * Keeping it constant makes every planet, satellite and UI highlight agree.
 */
export const lighting = {
  sunDirection: [-0.82, 0.42, 0.42] as const, // raking, upper-left; normalised in use
  sunColor: "#FFF3E0",
  ambient: "#0B1630",
  rimBlue: "#5BAEFF",
} as const;
