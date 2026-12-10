/**
 * Closest ZzFXMicro array for a plinkfx sound.
 *
 * ZzFXMicro (Frank Force, MIT) plays one oscillator. Its array order is the
 * function order, not the designer's on-screen order:
 *
 *   volume, randomness, frequency, attack, sustain, release, shape, shapeCurve,
 *   slide, deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation,
 *   bitCrush, delay, sustainVolume, decay, tremolo
 *
 * Shape: 0 sine, 1 triangle, 2 saw, 4 noise. A square is sine with shapeCurve 0
 * (0 = square, 1 = normal). Slide is linear, in kHz/s. There is no filter, no
 * second layer, and the release is linear. This file does not render audio.
 */
import type { Layer, Sound } from "./core/types.ts";

/** ZzFXMicro defaults, in array order. Omitted entries mean "use this". */
const DEFAULTS = [1, 0.05, 220, 0, 0, 0.1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0];

export interface ZzfxTranslation {
  /** Parameter values, or null when no single oscillator can stand in for the sound. */
  values: number[] | null;
  /** Parts of the sound the array leaves out. Empty when the array is faithful. */
  drops: string[];
  /** Model differences that remain (a linear slide, a linear release is not listed: it is always true). */
  notes: string[];
}

const r3 = (n: number) => {
  const x = Math.round(n * 1000) / 1000;
  return Object.is(x, -0) ? 0 : x;
};

const SHAPE: Record<string, number> = { sine: 0, triangle: 1, saw: 2, square: 0, noise: 4, pink: 4, brown: 4, crunch: 4 };

/** Compact array text: defaults become empty slots, trailing defaults are cut. `zzfx(...text)`. */
export function formatZzfx(values: number[]): string {
  const vals = DEFAULTS.map((d, i) => (i < values.length ? values[i] : d));
  let end = vals.length;
  while (end > 0 && vals[end - 1] === DEFAULTS[end - 1]) end--;
  const body = vals.slice(0, end).map((n, i) => (n === DEFAULTS[i] ? "" : num(n)));
  return "[" + body.join(",") + "]";
}

const num = (n: number) => {
  let s = String(n);
  if (s.includes("e") || s.includes("E")) s = n.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
  if (s.startsWith("0.")) return s.slice(1);
  if (s.startsWith("-0.")) return "-" + s.slice(2);
  return s;
};

const layerSpan = (L: Layer) => Math.max(L.a ?? 0.002, 0.001) + (L.h || 0) + (L.d ?? 0.2);

/**
 * Translate one sound. `drops` is empty only when every field that changes the
 * sound has a ZzFXMicro equivalent. Notes describe a sweep ZzFX can only approximate.
 */
export function translateZzfx(sound: Sound): ZzfxTranslation {
  const drops: string[] = [];
  const notes: string[] = [];
  if (sound.layers.length !== 1) {
    return {
      values: null,
      drops: [sound.layers.length < 1 ? "no layers" : `${sound.layers.length} layers; ZzFXMicro is one oscillator`],
      notes,
    };
  }
  if (sound.echo) drops.push("echo");
  if (sound.verb) drops.push("reverb");
  if (sound.bits) drops.push("bit depth");
  if (sound.rate) drops.push("sample-rate reduction");
  if (sound.loop) drops.push("seamless loop");

  const L = sound.layers[0];
  const wave = L.wave ?? "sine";
  const shape = SHAPE[wave];
  if (shape === undefined) {
    drops.push(`wave "${wave}" has no ZzFX shape`);
    return { values: null, drops, notes };
  }
  if (wave === "pink" || wave === "brown" || wave === "crunch") drops.push(`${wave} noise; ZzFX noise is white`);
  if (wave === "square" && L.duty !== undefined && Math.abs(L.duty - 0.5) > 0.05) drops.push("pulse width");

  const filters = [
    L.lp !== undefined && "low-pass",
    L.lpTo !== undefined && "low-pass sweep",
    L.hp !== undefined && "high-pass",
    L.hpTo !== undefined && "high-pass sweep",
    L.bp !== undefined && "band-pass",
    L.bpTo !== undefined && "band-pass sweep",
  ].filter((x): x is string => !!x);
  if (filters.length) drops.push(filters.join(", "));
  if (L.drive) drops.push("saturation");
  if (L.fm) drops.push("FM");
  if (L.arp) drops.push("arpeggio");
  if (L.vib) drops.push("vibrato");
  if (L.formant) drops.push("formant filter");
  if ((L.at || 0) > 0.001) drops.push("the layer starts late");

  const freq = L.freq ?? 440;
  const a = Math.max(L.a ?? 0.002, 0.001);
  const span = layerSpan(L);
  let slide = 0;
  if (L.to !== undefined && L.to !== freq) {
    const sweep = L.sweep ?? span;
    slide = r3((L.to - freq) / Math.max(sweep, 1e-3) / 1000);
    notes.push("pitch sweep is linear in ZzFX; plinkfx sweeps exponentially");
    if (L.curve !== undefined && L.curve !== 1) notes.push("sweep curve has no ZzFX equivalent");
    if (L.sweep !== undefined && L.sweep < span * 0.9) notes.push("ZzFX keeps sliding for the whole sound");
  }

  // vary is semitones of spread. ZzFX randomness is a fraction of the frequency, and it is not seeded.
  const vary = sound.vary ?? 0.4;
  const randomness = r3(Math.abs(2 ** (vary / 12) - 1));
  const gain = L.gain ?? 1;
  const values = DEFAULTS.slice();
  values[0] = r3(gain);
  values[1] = randomness;
  values[2] = r3(freq);
  values[3] = r3(a);
  values[4] = r3(L.h || 0);
  values[5] = r3(L.d ?? 0.2);
  values[6] = shape;
  values[7] = wave === "square" ? 0 : 1;
  values[8] = slide;
  return { values, drops, notes };
}
