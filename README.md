# ORBIT — Space Exploration · Cinematic UI/UX Motion Film

A premium 90-second motion-design film (Remotion + React + TypeScript + Three.js + GSAP, encoded with FFmpeg).
**This is a video project, not an application.** Every screen is a designed composition for the camera.

[![ORBIT — watch the film](docs/media/poster.jpg)](https://github.com/afnanramz-netizen/ORBIT/releases/tag/v1.0.0)

**▶ [Watch it in your browser →](https://afnanramz-netizen.github.io/ORBIT/)**

**⬇ [Download the film (1080p60)](https://github.com/afnanramz-netizen/ORBIT/releases/tag/v1.0.0)** — 90 s · 1920×1080 · 60 fps · H.264 · with a synthesised score.
The release also includes a light 960×540 preview. The website plays a 720p web copy (`docs/media/ORBIT-720p.mp4`).

![Eight scenes of ORBIT](docs/media/overview.jpg)

> **Status — the complete 90-second film is built** (`ORBIT-Film`, 1920×1080 · 60 fps · 5,400 frames).
> Eight scenes, seven designed transitions, photographic planets and deep-space imagery, and illustrative/simulated data labelled on screen.

| # | Scene | Time | What it shows |
|---|---|---|---|
| 1 | Opening + Earth reveal | 0–8 s | Mark draws in a star field → camera approaches a photographic Earth; Sun crests the limb |
| 2 | Home | 8–20 s | Circular reveal into the ORBIT home: nav, hero, exploration stats, discovery / mission / chart / planet cards |
| 3 | Solar System | 20–35 s | Orbiting planets, Sun, drawn-on orbits, fly-to camera, selection reticle, fact panel, log-distance ruler |
| 4 | Planets | 35–50 s | Earth · Mars · Saturn · Jupiter chapters, each with facts and one signature data visual |
| 5 | Missions | 50–62 s | Procedural spacecraft, mission cards, upcoming-launch countdown, mission profile (illustrative) |
| 6 | Satellite tracking | 62–73 s | Night-side Earth, orbit shells, live swarm, footprint, ground track, telemetry (simulated) |
| 7 | Discoveries | 73–83 s | Editorial spread: Hubble imagery with circular-reveal story changes; procedural galaxy map |
| 8 | Closing | 83–90 s | Mark redraws, tagline lands, credits, fade to black |

## Quick start

```bash
npm install
npm run audio           # synthesise the soundtrack → public/audio/orbit-score.wav (not stored in git; deterministic)
npm run studio          # Remotion Studio — scrub boards & compositions live
npm run boards          # render the 3 design boards as 4K PNGs → renders/boards/
npm run render:test     # 3 s pipeline proof: Remotion → ProRes master → FFmpeg H.264 → verify
npm run typecheck
```

Requirements: Node ≥ 20 (developed on 26), FFmpeg on `PATH` (developed on 6.0), macOS/Apple Silicon recommended for GPU-accelerated WebGL (ANGLE → Metal).
On first render Remotion downloads Chrome Headless Shell (~140 MB) into `node_modules/.remotion`.

## Deliverables

```bash
npm run render:preview   # renders/ORBIT-Preview.mp4   960×540, fast review render
npm run render:final     # renders/ORBIT-Final.mp4     1920×1080 @ 60 fps, H.264
npm run render:4k        # renders/ORBIT-Final-4K.mp4  3840×2160 @ 60 fps, H.264
npm run verify           # ffprobe + full decode + faststart check on the final file
npm run audio            # (re)generate public/audio/orbit-score.wav — the synthesised soundtrack
```

`render:final` is a two-step master pipeline: Remotion renders frames as lossless PNG → **ProRes 422 HQ** master →
`scripts/encode-h264.sh` (FFmpeg, `libx264 -preset slow -crf 14`, `aq-mode=3` to resist banding in dark gradients,
BT.709-tagged, `+faststart`). Optional audio: `AUDIO=/path/mix.wav npm run render:final`.

## Soundtrack

`scripts/make-soundtrack.mjs` synthesises the whole score in code — no samples, no downloads, nothing licensed — and is deterministic
(seeded), so it regenerates the identical file. It is cut to `src/film/timeline.ts`: an A-minor-family pad/sub bed that changes chord with each
scene beat, bell and pluck motifs on interface moments, a whoosh + impact on every transition, a pulse under the Missions scene, sonar pings on
satellite selection, and a resolve to A-major-9 on the tagline. Loudness-normalised to −16 LUFS / −1.5 dBTP (EBU R128, two-pass).
`render.sh` muxes `public/audio/orbit-score.wav` automatically; `AUDIO="" npm run render:final` renders silent.

## Project structure

```
src/
  Root.tsx, index.ts          composition registry
  styles/                     tokens.ts (colour, type, layout, glass, lighting) · fonts.ts · Backdrop
  motion/                     easing.ts (ORBIT motion language) · useGsapTimeline.ts (deterministic GSAP)
  utils/seeded.ts             seeded RNG — Math.random() is banned
  components/
    typography/               Text, Eyebrow, SplitReveal, OrbitMark / Wordmark
    interface/                GlassPanel, Chip, SimulatedTag, Stat, Button, NavPill, HairlineGrid, icons
    transitions/              SceneLayer (circle / depth / fade), FilmFinish (grain + vignette)
    three/                    Stars, SkyDome, Atmosphere, StudyPlanet, SpaceStage, Sun, OrbitLine, Spacecraft,
                              Satellites, Galaxy · planets/ (TexturedPlanet + shaders: Earth, Mars, Jupiter, Saturn…)
  scenes/
    DesignBoards/             Phase 1 boards + PipelineTest
    Opening/ Earth/ Home/ SolarSystem/ Planets/ Missions/ Satellites/ Discoveries/ Closing/   (Phases 2–5)
  film/                       OrbitFilm.tsx (composition) · timeline.ts (single source of scene timing) · shared.ts
  data/                       planets · missions · satellites · discoveries · storyboard (Phase 1, superseded)
public/ fonts/ textures/ models/ images/ audio/
renders/                      outputs (git-ignored)
scripts/                      remotion.sh · render.sh · encode-h264.sh · verify-video.sh · render-boards.sh
docs/                         PRODUCTION-PLAN.md · CREDITS.md · media/ (poster + gallery images)
```

## Design system in one screen

- **Canvas** authored at 1920×1080 / 60 fps; `--scale=2` re-renders true 4K (UI is vector/DOM, so it stays crisp).
- **Colour** — Space Black `#02040A` · Midnight Navy `#0B1A3A` · Atmospheric Blue `#4DA3FF` · Lunar Silver `#C9D2DE` · Soft White `#F3F6FB` · Stellar Amber `#F2B462` (≤ 3% of any frame).
- **Type** — Archivo Expanded (display) · Instrument Serif (editorial) · Geist (interface) · Geist Mono (labels/data). All SIL OFL, self-hosted in `public/fonts` (licenses included).
- **Light** — one Sun, upper-left and low, for every planet, satellite and glass highlight.
- **Honesty** — any illustrative or simulated figure carries a `SimulatedTag`.

## Determinism

Every frame is a pure function of `useCurrentFrame()`: seeded RNG for stars, GSAP timelines built paused and *seeked* per frame,
no wall-clock time, fonts gated by `delayRender`. Measured: 30 frames rendered at concurrency 1 vs 4 → 28 bit-identical;
2 differ by ≤ 2/255 levels on ~1% of pixels (GPU float rounding, invisible and below H.264 noise).

## Troubleshooting

- **`Target closed` / Chrome crashes immediately (macOS).** In some shells, launching through a shebang (`npx remotion …`, `./script.sh`)
  makes Chrome Headless Shell exit at startup (`icudtl.dat not found`). Launching through an explicit interpreter works: this project's
  npm scripts use `bash scripts/remotion.sh …` → `node …/remotion-cli.js`. Use `npm run …` or `bash scripts/…`, not `npx remotion`.
- **First ever render is slow** — bundling plus the one-time Chrome download.
- **`chrome://gpu` / `remotion gpu` fails** — expected with headless-shell. Confirmed instead via WebGL renderer string:
  `ANGLE (Apple, ANGLE Metal Renderer: Apple M1 Pro)`.

## Design boards

| Creative direction | Design system | Storyboard |
|---|---|---|
| ![](docs/media/board-direction.jpg) | ![](docs/media/board-system.jpg) | ![](docs/media/board-storyboard.jpg) |

## Licences & credits

**Code:** MIT — see [`LICENSE`](LICENSE). The MIT licence covers this project's own source code and original design work only; it does **not** relicense the third-party material below, which keeps its own licence and attribution requirements (note that the rendered film includes the CC BY textures and photograph, so redistributing it requires the credits shown in its closing titles). Fonts: SIL OFL 1.1 (`public/fonts/licenses`). Planet textures: Solar System Scope (CC BY 4.0). Deep-space photography:
NASA/ESA public domain, plus Andromeda by Adam Evans (**CC BY 2.0** — not NASA). Full table in `docs/CREDITS.md`; the closing titles credit them on screen.

## Honesty about content

Missions, mission data, satellite positions, exploration counters and the galaxy map are **illustrative or simulated** and are labelled on screen.
Planet facts come from NASA planetary fact sheets, rounded — re-verify any figure before publishing it as fact.
