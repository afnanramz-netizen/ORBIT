#!/usr/bin/env node
/**
 * ORBIT — procedural soundtrack.
 *
 * Fully synthesised (no samples, no downloads, nothing licensed) and DETERMINISTIC: seeded noise,
 * so every run produces the identical file. Cut to the film's timeline (src/film/timeline.ts):
 * 90 s · 48 kHz · stereo · loudness-normalised to −16 LUFS / −1.5 dBTP.
 *
 *   node scripts/make-soundtrack.mjs        →  public/audio/orbit-score.wav
 *
 * Layers: sub + pad (A-minor family, one chord per scene beat) · pluck/bell motifs ·
 * whooshes + impacts on every transition · UI ticks/pings on interface moments · Freeverb + ping-pong echo.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public/audio/orbit-score.wav");
const SR = 48000;
const DUR = 90;
const N = SR * DUR;
const TAU = Math.PI * 2;

/* ───────────────────────── helpers ───────────────────────── */
const mulberry32 = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const rnd = mulberry32(20261214);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const lerp = (a, b, t) => a + (b - a) * t;

const dryL = new Float32Array(N), dryR = new Float32Array(N);
const rvIn = new Float32Array(N); // reverb send (mono)
const ecIn = new Float32Array(N); // echo send (mono)

/** add a mono voice at time t0 (s) */
const mix = (buf, t0, { gain = 1, pan = 0, rv = 0.3, ec = 0 } = {}) => {
  const i0 = Math.round(t0 * SR);
  const a = ((pan + 1) * Math.PI) / 4;
  const gl = Math.cos(a) * gain, gr = Math.sin(a) * gain;
  for (let i = 0; i < buf.length; i++) {
    const k = i0 + i;
    if (k < 0) continue;
    if (k >= N) break;
    const v = buf[i];
    dryL[k] += v * gl; dryR[k] += v * gr;
    rvIn[k] += v * gain * rv;
    if (ec) ecIn[k] += v * gain * ec;
  }
};
/** add a stereo voice */
const mixSt = (bl, br, t0, { gain = 1, rv = 0.3, ec = 0 } = {}) => {
  const i0 = Math.round(t0 * SR);
  for (let i = 0; i < bl.length; i++) {
    const k = i0 + i;
    if (k < 0) continue;
    if (k >= N) break;
    dryL[k] += bl[i] * gain; dryR[k] += br[i] * gain;
    const m = (bl[i] + br[i]) * 0.5 * gain;
    rvIn[k] += m * rv;
    if (ec) ecIn[k] += m * ec;
  }
};

/* ───────────────────────── voices ───────────────────────── */
/** slow, warm pad note: 3 detuned saws + sine body, cascaded low-pass with a breathing cutoff */
const padNote = (midi, dur, { atk = 2.6, rel = 3.6, cutoff = 1500, lfo = 0.06, ph = 0 } = {}) => {
  const len = Math.ceil((dur + rel) * SR);
  const out = new Float32Array(len);
  const f0 = mtof(midi);
  const det = [-7, 0, 7].map((c) => Math.pow(2, c / 1200));
  const phs = det.map(() => rnd());
  let l1 = 0, l2 = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    let env = t < atk ? smooth(t / atk) : 1;
    if (t > dur) env *= Math.exp(-((t - dur) * 5) / rel);
    let s = 0;
    for (let v = 0; v < 3; v++) { phs[v] += (f0 * det[v]) / SR; if (phs[v] >= 1) phs[v] -= 1; s += 2 * phs[v] - 1; }
    s = (s / 3) * 0.55 + Math.sin(TAU * phs[1]) * 0.45;
    const fc = cutoff * (0.72 + 0.28 * Math.sin(TAU * lfo * t + ph)) * (0.45 + 0.55 * smooth(t / (atk * 1.3)));
    const a = 1 - Math.exp((-TAU * fc) / SR);
    l1 += a * (s - l1); l2 += a * (l1 - l2);
    out[i] = l2 * env;
  }
  return out;
};

const subTone = (freq, dur, { atk = 1.4, rel = 2.2 } = {}) => {
  const len = Math.ceil((dur + rel) * SR);
  const out = new Float32Array(len);
  let p = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    let env = t < atk ? smooth(t / atk) : 1;
    if (t > dur) env *= Math.exp(-((t - dur) * 5) / rel);
    p += freq / SR;
    out[i] = (Math.sin(TAU * p) * 0.85 + Math.sin(TAU * p * 2) * 0.12) * env;
  }
  return out;
};

const pluck = (freq, { len = 1.8, bright = 1 } = {}) => {
  const n = Math.ceil(len * SR);
  const out = new Float32Array(n);
  let p = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    p += freq / SR;
    const env = Math.exp(-t * 2.9) * (1 - Math.exp(-t * 700));
    const tri = 4 * Math.abs((p % 1) - 0.5) - 1;
    const s = Math.sin(TAU * p) * 0.65 + tri * 0.28 + Math.sin(TAU * p * 2) * 0.22 * Math.exp(-t * 6);
    const fc = 500 + 6000 * bright * Math.exp(-t * 6.5);
    lp += (1 - Math.exp((-TAU * fc) / SR)) * (s - lp);
    out[i] = lp * env;
  }
  return out;
};

const bell = (freq, { len = 5.5, decay = 1 } = {}) => {
  const n = Math.ceil(len * SR);
  const out = new Float32Array(n);
  const parts = [[1, 1, 0.9], [2.0, 0.42, 1.3], [2.76, 0.3, 1.8], [4.07, 0.17, 2.6], [5.43, 0.09, 3.4]];
  for (const [r, a, d] of parts) {
    const f = freq * r;
    if (f > 12000) continue;
    const rate = (1.05 * d) / decay;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      out[i] += Math.sin(TAU * f * t) * a * Math.exp(-t * rate) * (1 - Math.exp(-t * 900));
    }
  }
  return out;
};

const impact = (size = 1, len = 3.6) => {
  const n = Math.ceil(len * SR);
  const out = new Float32Array(n);
  let p = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 34 + 70 * Math.exp(-t * 7);
    p += f / SR;
    const body = Math.sin(TAU * p) * Math.exp(-t * (1.2 / size)) * 0.7;
    lp += (1 - Math.exp((-TAU * 260) / SR)) * ((rnd() * 2 - 1) - lp);
    const noise = lp * Math.exp(-t * 4.2) * 1.4;
    const click = i < 90 ? (rnd() * 2 - 1) * (1 - i / 90) * 0.35 : 0;
    out[i] = body + noise + click;
  }
  return out;
};

const whoosh = (dur, { f0 = 300, f1 = 6500, peak = 0.55, pan0 = -0.6, pan1 = 0.6, q = 1.15, curve = 1.5 } = {}) => {
  const n = Math.ceil(dur * SR);
  const L = new Float32Array(n), R = new Float32Array(n);
  let low = 0, band = 0;
  for (let i = 0; i < n; i++) {
    const x = i / n;
    const fc = Math.min(9000, f0 * Math.pow(f1 / f0, x));
    const f = 2 * Math.sin((Math.PI * fc) / SR);
    const high = (rnd() * 2 - 1) - low - band / q;
    band += f * high; low += f * band;
    let amp = x < peak ? smooth(x / peak) : smooth((1 - x) / (1 - peak));
    amp = Math.pow(amp, curve);
    const v = band * amp;
    const a = ((lerp(pan0, pan1, x) + 1) * Math.PI) / 4;
    L[i] = v * Math.cos(a); R[i] = v * Math.sin(a);
  }
  return [L, R];
};

const tick = (freq = 3200, len = 0.07) => {
  const n = Math.ceil(len * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; out[i] = (Math.sin(TAU * freq * t) * 0.7 + Math.sin(TAU * freq * 1.505 * t) * 0.3) * Math.exp(-t * 160) * (1 - Math.exp(-t * 4000)); }
  return out;
};

const shimmer = (dur, notes, { atk = 2.2, rel = 2.4 } = {}) => {
  const len = Math.ceil((dur + rel) * SR);
  const out = new Float32Array(len);
  const ps = notes.map(() => rnd());
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    let env = t < atk ? smooth(t / atk) : 1;
    if (t > dur) env *= Math.exp(-((t - dur) * 5) / rel);
    let s = 0;
    notes.forEach((m, k) => {
      ps[k] += mtof(m) / SR;
      s += Math.sin(TAU * ps[k]) * (0.55 + 0.45 * Math.sin(TAU * (0.35 + k * 0.11) * t + k * 1.7));
    });
    out[i] = (s / notes.length) * env;
  }
  return out;
};

/* ───────────────────────── musical material ───────────────────────── */
const CH = {
  Am9: { bass: 33, pad: [57, 60, 64, 67, 71] },
  Fmaj7: { bass: 29, pad: [53, 57, 60, 64] },
  Cmaj9: { bass: 36, pad: [55, 59, 62, 64, 67] },
  Gadd9: { bass: 31, pad: [55, 59, 62, 69] },
  Dm9: { bass: 38, pad: [57, 60, 64, 65] },
  Amaj9: { bass: 33, pad: [57, 61, 64, 68, 71] },
};
// [start, end, chord, intensity]   (seconds on the film timeline)
const HARMONY = [
  [0.0, 8.0, "Am9", 0.55],
  [8.0, 14.0, "Fmaj7", 0.8],
  [14.0, 20.0, "Cmaj9", 0.85],
  [20.0, 26.0, "Gadd9", 0.9],
  [26.0, 31.0, "Am9", 0.9],
  [31.0, 35.0, "Fmaj7", 0.9],
  [35.0, 38.75, "Cmaj9", 0.9],
  [38.75, 42.5, "Dm9", 0.95],
  [42.5, 46.25, "Fmaj7", 0.95],
  [46.25, 50.0, "Gadd9", 1.0],
  [50.0, 56.0, "Am9", 1.0],
  [56.0, 62.0, "Fmaj7", 1.0],
  [62.0, 67.5, "Dm9", 0.7],
  [67.5, 73.0, "Am9", 0.72],
  [73.0, 78.0, "Fmaj7", 1.05],
  [78.0, 83.0, "Cmaj9", 1.15],
  [83.0, 86.2, "Am9", 0.8],
  [86.2, 90.0, "Amaj9", 1.0],
];

/* pads + bass */
HARMONY.forEach(([a, b, name, inten], idx) => {
  const c = CH[name];
  const lead = idx === 0 ? 0 : 1.2; // overlap into the previous chord for a seamless crossfade
  const start = a - lead + (idx === 0 ? 0.6 : 0);
  const dur = b - start + 1.0;
  c.pad.forEach((m, k) => {
    const note = padNote(m, dur, { cutoff: 1100 + 900 * inten, lfo: 0.045 + k * 0.011, ph: k * 1.3 + idx });
    mix(note, start, { gain: 0.075 * inten, pan: -0.55 + (k / (c.pad.length - 1)) * 1.1, rv: 0.55 });
  });
  mix(subTone(mtof(c.bass), dur), start, { gain: 0.075 * Math.min(1, inten + 0.1), pan: 0, rv: 0.1 });
  mix(subTone(mtof(c.bass + 12), dur, { atk: 2.0 }), start, { gain: 0.045 * inten, pan: 0, rv: 0.3 });
});

/* ───── events ───── */
const WH = (t, d, o = {}, g = 0.2, rv = 0.5) => { const [l, r] = whoosh(d, o); mixSt(l, r, t, { gain: g, rv }); };
const IM = (t, size = 1, g = 0.5) => mix(impact(size), t, { gain: g, rv: 0.35 });
const BL = (t, m, g = 0.09, pan = 0, ec = 0.35, decay = 1) => mix(bell(mtof(m), { decay }), t, { gain: g, pan, rv: 0.6, ec });
const PL = (t, m, g = 0.08, pan = 0, ec = 0.5, bright = 1) => mix(pluck(mtof(m), { bright }), t, { gain: g, pan, rv: 0.45, ec });
const TK = (t, g = 0.035, f = 3200, pan = 0) => mix(tick(f), t, { gain: g, pan, rv: 0.25, ec: 0.2 });
const SH = (t, dur, notes, g = 0.05) => mix(shimmer(dur, notes), t, { gain: g, rv: 0.7, ec: 0.15 });

/* ── SCENE 1 · opening + Earth reveal (0–8) ── */
[[0.62, 81], [1.0, 88], [1.42, 93], [1.95, 85]].forEach(([t, m], i) => BL(t, m, 0.075, -0.4 + i * 0.27, 0.45));
WH(1.5, 1.6, { f0: 900, f1: 7000, peak: 0.7 }, 0.07);
WH(2.55, 1.9, { f0: 120, f1: 1800, peak: 0.85, curve: 1.2 }, 0.12);
SH(2.8, 5.2, [81, 88, 93, 100], 0.06);
IM(4.05, 1.0, 0.22);
[[3.95, 76], [4.45, 81], [4.95, 84]].forEach(([t, m], i) => BL(t, m, 0.06, 0.25 - i * 0.2, 0.3));
TK(4.5, 0.04, 2600); TK(4.62, 0.03, 3100); TK(4.74, 0.03, 3600); TK(4.86, 0.025, 4200);
WH(4.8, 2.2, { f0: 400, f1: 5200, peak: 0.8 }, 0.1);
BL(5.7, 93, 0.075, 0.1, 0.5, 1.5);
WH(7.2, 1.7, { f0: 250, f1: 8200, peak: 0.78, pan0: -0.7, pan1: 0.7 }, 0.2);
IM(8.05, 0.9, 0.3);

/* ── SCENE 2 · home (8–20) ── */
[[7.78, 3600], [7.9, 3000]].forEach(([t, f]) => TK(t, 0.03, f));
[[8.35, 69], [8.7, 72]].forEach(([t, m]) => PL(t, m, 0.07, -0.3));
[8.45, 8.6, 8.75].forEach((t, i) => TK(t, 0.03, 2800 + i * 400, 0.5));
[[9.15, 69], [9.3, 72], [9.45, 76], [9.6, 79]].forEach(([t, m], i) => PL(t, m, 0.075, -0.45 + i * 0.3, 0.55));
[10.2, 10.35, 10.5, 10.65, 10.8, 10.95, 11.1, 11.25].forEach((t, i) => TK(t, 0.02, 2200 + i * 260));
// ambient arpeggio
for (let t = 12.0, i = 0; t < 19.2; t += 1.2, i++) {
  const seq = t < 14 ? [65, 69, 72, 76] : [64, 67, 71, 74];
  PL(t, seq[i % 4] + 12, 0.045, ((i % 5) - 2) * 0.22, 0.55, 0.7);
}
WH(15.2, 1.2, { f0: 500, f1: 4000, peak: 0.5 }, 0.07); BL(15.45, 88, 0.06, 0.3, 0.4);
WH(18.7, 1.8, { f0: 3600, f1: 160, peak: 0.45, pan0: 0.5, pan1: -0.5 }, 0.2);
IM(20.0, 0.8, 0.28);

/* ── SCENE 3 · solar system (20–35) ── */
SH(20.0, 4.0, [57, 64, 69, 76], 0.05);
mix(((n) => { const o = new Float32Array(n); let lp = 0; for (let i = 0; i < n; i++) { lp += (1 - Math.exp((-TAU * 70) / SR)) * ((rnd() * 2 - 1) - lp); o[i] = lp * smooth(i / (SR * 1.5)) * smooth((n - i) / (SR * 2.5)) * 2.6; } return o; })(SR * 5), 20.2, { gain: 0.09, rv: 0.2 });
[[23.6, 1.7, 25.2, 88], [27.0, 1.5, 28.4, 84], [29.6, 1.7, 31.2, 81], [32.4, 1.3, 33.6, 93]].forEach(([t, d, arrive, m], i) => {
  WH(t, d, { f0: 200, f1: 3600, peak: 0.55, pan0: -0.5, pan1: 0.5 }, 0.13, 0.55);
  IM(t + 0.02, 0.45, 0.14);
  BL(arrive, m, 0.09, -0.3 + i * 0.2, 0.6, 1.1);
  TK(arrive + 0.35, 0.03, 3400); TK(arrive + 0.5, 0.03, 3900);
});
for (let t = 21.0, i = 0; t < 34.2; t += 1.8, i++) PL(t, [69, 72, 76, 79, 76, 72][i % 6] + (t > 26 && t < 31 ? 0 : 0), 0.04, ((i % 5) - 2) * 0.25, 0.6, 0.6);
WH(34.3, 1.4, { f0: 260, f1: 7600, peak: 0.8, pan0: -0.7, pan1: 0.7 }, 0.2);

/* ── SCENE 4 · planets (35–50) ── */
IM(35.0, 1.5, 0.5);
[
  { t: 35.0, a: 76, b: 83, name: "earth" },
  { t: 38.75, a: 74, b: 81, name: "mars" },
  { t: 42.5, a: 72, b: 79, name: "saturn" },
  { t: 46.25, a: 67, b: 74, name: "jupiter" },
].forEach(({ t, a, b, name }, i) => {
  if (i > 0) IM(t - 0.05, 1.1, 0.34);
  BL(t + 0.15, a, 0.1, i % 2 ? 0.35 : -0.35, 0.5, 1.2);
  BL(t + 0.5, b, 0.075, i % 2 ? 0.25 : -0.25, 0.5, 1.2);
  [0.95, 1.05, 1.15, 1.25].forEach((o, k) => TK(t + o, 0.026, 2400 + k * 420, i % 2 ? 0.4 : -0.4));
  WH(t + 3.2, 0.75, { f0: 300, f1: 5200, peak: 0.6, pan0: i % 2 ? 0.6 : -0.6, pan1: i % 2 ? 0.2 : -0.2 }, 0.2, 0.5);
  mix(pluck(mtof(a + 12), { bright: 0.8 }), t + 1.4, { gain: 0.05, pan: i % 2 ? 0.4 : -0.4, rv: 0.5, ec: 0.55 });
  void name;
});

/* ── SCENE 5 · missions (50–62) ── */
WH(49.4, 1.2, { f0: 3500, f1: 180, peak: 0.45 }, 0.2);
IM(50.0, 1.0, 0.34);
for (let t = 50.9, k = 0; t < 61.8; t += 0.6, k++) {
  const k0 = impact(0.18, 0.7);
  mix(k0, t, { gain: 0.11, rv: 0.05 });
  if (t > 51.5) TK(t + 0.3, 0.012, 5200, ((k % 4) - 1.5) * 0.3);
}
for (let t = 51.2, i = 0; t < 61.4; t += 0.3, i++) {
  const bank = t < 56 ? [69, 72, 76, 79, 76, 72, 79, 83] : [65, 69, 72, 76, 72, 69, 76, 79];
  PL(t, bank[i % 8], 0.036, Math.sin(i * 0.7) * 0.45, 0.62, 0.7);
}
[[51.9, 93], [53.7, 88], [55.5, 84]].forEach(([t, m]) => { BL(t, m, 0.08, 0.2, 0.6, 1.2); TK(t - 0.1, 0.04, 4200); });
[50.4, 50.55, 50.7].forEach((t, i) => TK(t, 0.03, 2800 + i * 500, -0.5));
WH(61.2, 1.1, { f0: 220, f1: 7800, peak: 0.8, pan0: -0.7, pan1: 0.7 }, 0.2);

/* ── SCENE 6 · satellite tracking (62–73) ── */
IM(62.0, 1.2, 0.4);
SH(62.8, 3.2, [74, 81, 86, 93], 0.045);
[[62.4, 81], [65.2, 76], [67.9, 84], [70.5, 79]].forEach(([t, m], i) => {
  mix(pluck(mtof(m + 12), { len: 2.4, bright: 1.2 }), t, { gain: 0.1, pan: -0.3 + i * 0.2, rv: 0.55, ec: 0.9 });
  BL(t + 0.02, m + 12, 0.045, -0.3 + i * 0.2, 0.7, 0.8);
});
for (let t = 63.4; t < 72.4; t += 0.45 + rnd() * 0.5) TK(t, 0.016, 3000 + Math.floor(rnd() * 5) * 500, (rnd() - 0.5) * 1.2);
for (let t = 64.0, i = 0; t < 72.5; t += 2.4, i++) PL(t, [62, 65, 69, 72][i % 4] + 12, 0.04, ((i % 3) - 1) * 0.35, 0.7, 0.6);
WH(71.8, 1.4, { f0: 3400, f1: 170, peak: 0.45 }, 0.2);

/* ── SCENE 7 · discoveries (73–83) ── */
IM(73.0, 1.1, 0.34);
[73.0, 76.0, 78.6, 81.0].forEach((t, i) => {
  if (i > 0) { WH(t - 0.35, 1.2, { f0: 300, f1: 6200, peak: 0.7, pan0: -0.6, pan1: 0.6 }, 0.13); IM(t + 0.35, 0.7, 0.16); }
  const arp = [[65, 69, 72, 76, 81], [67, 71, 74, 79, 83], [64, 67, 71, 76, 79], [65, 69, 72, 76, 84]][i];
  arp.forEach((m, k) => BL(t + 0.3 + k * 0.16, m + 12, 0.055, -0.5 + k * 0.25, 0.5, 1.4));
});
SH(75.5, 7.0, [72, 79, 84, 88], 0.06);
[75.7, 75.85, 76.0].forEach((t, i) => TK(t, 0.025, 3000 + i * 500, 0.5));
WH(79.4, 3.4, { f0: 160, f1: 8600, peak: 0.97, curve: 2.0, pan0: -0.5, pan1: 0.5 }, 0.17, 0.6);
IM(82.9, 1.6, 0.26);

/* ── SCENE 8 · closing (83–90) ── */
[[83.9, 69], [84.35, 76], [84.8, 81], [85.25, 88]].forEach(([t, m], i) => BL(t, m, 0.09, -0.3 + i * 0.2, 0.5, 1.3));
WH(84.2, 1.8, { f0: 600, f1: 6800, peak: 0.75 }, 0.08);
IM(85.65, 1.4, 0.3);
[[85.65, 69], [85.67, 76], [85.69, 81]].forEach(([t, m], i) => BL(t, m, 0.08, -0.4 + i * 0.4, 0.4, 1.6));
// the resolve: A-major-9 shimmer bloom on "What You Know."
[[86.2, 81, -0.5], [86.26, 85, -0.2], [86.32, 88, 0.2], [86.38, 92, 0.5], [86.5, 95, 0.0]].forEach(([t, m, p]) => BL(t, m, 0.1, p, 0.55, 2.0));
SH(86.2, 3.0, [81, 85, 88, 92, 95], 0.075);
TK(87.7, 0.03, 3800);

/* ───────────────────────── effects & master ───────────────────────── */
/** Freeverb-style stereo reverb */
const reverb = (inp, { fb = 0.945, damp = 0.4, pre = 0.028, hp = 130, lpf = 8800 } = {}) => {
  const s = SR / 44100;
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((d) => Math.round(d * s));
  const aps = [556, 441, 341, 225].map((d) => Math.round(d * s));
  const spread = Math.round(23 * s);
  const mk = (off) => ({
    c: combs.map((d) => ({ buf: new Float32Array(d + off), i: 0, lp: 0 })),
    a: aps.map((d) => ({ buf: new Float32Array(d + off), i: 0 })),
  });
  const ch = [mk(0), mk(spread)];
  const out = [new Float32Array(N), new Float32Array(N)];
  const pd = Math.round(pre * SR);
  const ahp = Math.exp((-TAU * hp) / SR), alp = 1 - Math.exp((-TAU * lpf) / SR);
  for (let c = 0; c < 2; c++) {
    const { c: cs, a: as } = ch[c];
    let hx = 0, hy = 0, ly = 0;
    for (let n = 0; n < N; n++) {
      const x = (n >= pd ? inp[n - pd] : 0) * 0.015 * (c ? 0.97 : 1);
      let sum = 0;
      for (const cb of cs) {
        const y = cb.buf[cb.i];
        cb.lp = y * (1 - damp) + cb.lp * damp;
        cb.buf[cb.i] = x + cb.lp * fb;
        if (++cb.i >= cb.buf.length) cb.i = 0;
        sum += y;
      }
      for (const ap of as) {
        const y = ap.buf[ap.i];
        const v = sum;
        sum = -v + y;
        ap.buf[ap.i] = v + y * 0.5;
        if (++ap.i >= ap.buf.length) ap.i = 0;
      }
      // high-pass then low-pass the return
      const hpv = ahp * (hy + sum - hx); hx = sum; hy = hpv;
      ly += alp * (hpv - ly);
      out[c][n] = ly;
    }
  }
  return out;
};

/** ping-pong echo (dotted-eighth @100 BPM) */
const echo = (inp, { time = 0.45, fb = 0.46, tone = 3800 } = {}) => {
  const d = Math.round(time * SR);
  const bl = new Float32Array(d), br = new Float32Array(d);
  const outL = new Float32Array(N), outR = new Float32Array(N);
  const a = 1 - Math.exp((-TAU * tone) / SR);
  let i = 0, lpl = 0, lpr = 0;
  for (let n = 0; n < N; n++) {
    const yl = bl[i], yr = br[i];
    lpl += a * (yl - lpl); lpr += a * (yr - lpr);
    bl[i] = inp[n] + lpr * fb;
    br[i] = lpl * fb;
    outL[n] = yl; outR[n] = yr;
    if (++i >= d) i = 0;
  }
  return [outL, outR];
};

console.log("• synthesising reverb + echo buses…");
const [ecL, ecR] = echo(ecIn);
for (let n = 0; n < N; n++) { dryL[n] += ecL[n] * 0.8; dryR[n] += ecR[n] * 0.8; rvIn[n] += (ecL[n] + ecR[n]) * 0.25; }
const [rvL, rvR] = reverb(rvIn);
const WET = 1.7;
const L = new Float32Array(N), R = new Float32Array(N);
for (let n = 0; n < N; n++) { L[n] = dryL[n] + rvL[n] * WET; R[n] = dryR[n] + rvR[n] * WET; }

// DC block, gentle soft-clip, fades
let px = [0, 0], py = [0, 0];
const ch = [L, R];
for (let c = 0; c < 2; c++) {
  const x = ch[c];
  for (let n = 0; n < N; n++) {
    const v = x[n];
    const y = v - px[c] + 0.9995 * py[c];
    px[c] = v; py[c] = y;
    const t = n / SR;
    let g = 1;
    if (t < 0.5) g = smooth(t / 0.5);
    if (t > DUR - 2.2) g *= smooth((DUR - t) / 2.2);
    x[n] = Math.tanh(y * 1.1) * g;
  }
}

/* write 24-bit WAV (pre-normalisation), then loudness-normalise with ffmpeg */
const writeWav = (file, bitDepth = 24) => {
  const bytes = bitDepth / 8;
  const buf = Buffer.alloc(44 + N * 2 * bytes);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 2 * bytes, 4); buf.write("WAVE", 8); buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2 * bytes, 28); buf.writeUInt16LE(2 * bytes, 32); buf.writeUInt16LE(bitDepth, 34);
  buf.write("data", 36); buf.writeUInt32LE(N * 2 * bytes, 40);
  let o = 44;
  for (let n = 0; n < N; n++) for (let c = 0; c < 2; c++) {
    const s = clamp(ch[c][n], -1, 1);
    const v = Math.round(s * 8388607);
    buf.writeIntLE(v, o, 3); o += 3;
  }
  fs.writeFileSync(file, buf);
};

const tmp = path.join(os.tmpdir(), `orbit-score-raw-${process.pid}.wav`);
writeWav(tmp);
fs.mkdirSync(path.dirname(OUT), { recursive: true });

// two-pass EBU R128 normalisation → −16 LUFS integrated, −1.5 dBTP
const TARGET = "I=-16:TP=-1.5:LRA=11";
const pass1 = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", tmp, "-af", `loudnorm=${TARGET}:print_format=json`, "-f", "null", "-"], { encoding: "utf8" });
const json = JSON.parse(pass1.stderr.slice(pass1.stderr.lastIndexOf("{"), pass1.stderr.lastIndexOf("}") + 1));
const af = `loudnorm=${TARGET}:measured_I=${json.input_i}:measured_TP=${json.input_tp}:measured_LRA=${json.input_lra}:measured_thresh=${json.input_thresh}:offset=${json.target_offset}:linear=true`;
const pass2 = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", tmp, "-af", af, "-ar", String(SR), "-c:a", "pcm_s24le", OUT], { encoding: "utf8" });
if (pass2.status !== 0) { console.error(pass2.stderr); process.exit(1); }
fs.unlinkSync(tmp);
console.log(`✓ ${path.relative(ROOT, OUT)}  (measured ${json.input_i} LUFS → normalised to −16 LUFS)`);
