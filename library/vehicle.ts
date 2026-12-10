import { def } from "./def.ts";

// Engines are detuned saws through a low-pass with drive; tyres are a narrow resonant noise band.

export default def("vehicle", {
  "engine-start": ["Engine cranks, catches and idles", {
    vary: 0.3,
    layers: [
      ...[0, 0.12, 0.24].map((at) => ({ wave: "saw" as const, freq: 40, to: 30, lp: 500, at, a: 0.01, d: 0.09, shape: -3, drive: 1.5, gain: 0.6 })),
      { wave: "saw", freq: 30, to: 70, curve: 3, vib: [14, 1], lp: 900, at: 0.36, a: 0.01, h: 0.5, d: 0.4, shape: -3, drive: 2 },
      { wave: "square", freq: 35, to: 72, curve: 3, lp: 400, at: 0.36, a: 0.01, h: 0.5, d: 0.4, shape: -3, gain: 0.5 },
      { wave: "brown", lp: 400, at: 0.36, a: 0.02, h: 0.5, d: 0.4, gain: 0.3 },
    ],
  }],
  "engine-rev": ["Throttle blip: engine revs up and falls back", {
    vary: 0.5,
    layers: [
      { wave: "saw", freq: 60, to: 210, curve: 0.7, sweep: 0.35, lp: 1500, kt: 0.5, a: 0.02, h: 0.3, d: 0.5, shape: -3, drive: 2 },
      { wave: "saw", freq: 121, to: 425, curve: 0.7, sweep: 0.35, bp: 1800, q: 2, kt: 1, a: 0.02, h: 0.3, d: 0.4, shape: -3, gain: 0.3 },
      { wave: "brown", lp: 500, a: 0.02, h: 0.3, d: 0.5, gain: 0.3 },
    ],
  }],
  "tire-screech": ["Tyres squeal on a hard turn or brake", {
    vary: 0.6,
    varyF: 2,
    layers: [
      { wave: "noise", bp: 2400, bpTo: 2100, q: 12, a: 0.04, h: 0.45, d: 0.25, shape: -3, gain: 1.2 },
      { wave: "saw", freq: 1150, to: 1000, vib: [18, 0.4], bp: 2300, q: 6, a: 0.04, h: 0.45, d: 0.25, shape: -3, gain: 0.25 },
      { wave: "pink", lp: 800, a: 0.04, h: 0.4, d: 0.2, gain: 0.2 },
    ],
  }],
  "car-crash": ["Car crash: metal crunch, glass and debris", {
    varyF: 2,
    varyG: 1.5,
    verb: [0.35, 0.15],
    layers: [
      { wave: "noise", hp: 1500, a: 0.001, d: 0.05, shape: -4, drive: 2 },
      { wave: "metal", freq: 380, bp: 1500, q: 1.2, a: 0.001, d: 0.5, shape: -4, drive: 2 },
      { wave: "sine", freq: 95, to: 35, curve: 2, a: 0.001, d: 0.35, shape: -4, drive: 2 },
      { wave: "brown", lp: 900, lpTo: 200, a: 0.001, d: 0.6, shape: -4, drive: 1, gain: 0.8 },
      ...[0.12, 0.2, 0.31, 0.42].map((at, i) => ({ wave: "metal" as const, freq: 1400 + i * 300, hp: 3500, at, a: 0.001, d: 0.08, shape: -5, gain: 0.3 })),
    ],
  }],
  "car-horn": ["Two-tone car horn honk", {
    vary: 0.15,
    layers: [
      { wave: "square", freq: 415, a: 0.01, h: 0.3, d: 0.08, shape: -3, bp: 1200, q: 1.2, drive: 1.5 },
      { wave: "square", freq: 523, a: 0.01, h: 0.3, d: 0.08, shape: -3, bp: 1500, q: 1.2, drive: 1.5, gain: 0.8 },
    ],
  }],
  boost: ["Nitro / turbo boost: whoosh with a rising jet whine", {
    vary: 0.4,
    varyF: 2,
    layers: [
      { wave: "noise", bp: 800, bpTo: 3500, q: 1, a: 0.03, h: 0.3, d: 0.4, shape: -3 },
      { wave: "saw", freq: 300, to: 1200, curve: 0.8, bp: 2000, q: 3, kt: 1, a: 0.05, h: 0.3, d: 0.3, shape: -3, gain: 0.25 },
      { wave: "brown", lp: 300, a: 0.01, d: 0.4, shape: -3, drive: 1, gain: 0.6 },
      { wave: "sine", freq: 90, to: 45, a: 0.001, d: 0.2, shape: -5, gain: 0.6 },
    ],
  }],
  "gear-shift": ["Gear change: a clunk, then the revs dip and climb", {
    vary: 0.3,
    layers: [
      { wave: "saw", freq: 95, to: 48, sweep: 0.1, lp: 700, drive: 1.2, a: 0.008, d: 0.1, shape: -4, gain: 0.5 },
      { wave: "noise", bp: 480, q: 2, at: 0.07, a: 0.001, d: 0.04, shape: -5, drive: 1 },
      { wave: "modal", freq: 170, modes: [1, 2.2, 3.9], at: 0.07, a: 0.001, d: 0.1, shape: -5, gain: 0.55 },
      { wave: "saw", freq: 46, to: 120, sweep: 0.32, at: 0.13, lp: 900, kt: 0.5, drive: 1.3, a: 0.02, h: 0.12, d: 0.22, shape: -3 },
    ],
  }],
  "horn-truck": ["Low air horn, two blasts", {
    vary: 0.08,
    layers: [
      { wave: "saw", freq: 155, bp: 650, q: 1.6, drive: 1.6, a: 0.02, h: 0.32, d: 0.08, shape: -3 },
      { wave: "square", freq: 233, bp: 900, q: 1.2, drive: 1, a: 0.02, h: 0.32, d: 0.08, shape: -3, gain: 0.4 },
      { wave: "saw", freq: 155, bp: 650, q: 1.6, drive: 1.6, at: 0.52, a: 0.02, h: 0.48, d: 0.1, shape: -3 },
      { wave: "square", freq: 233, bp: 900, q: 1.2, drive: 1, at: 0.52, a: 0.02, h: 0.48, d: 0.1, shape: -3, gain: 0.4 },
    ],
  }],
  "car-door": ["Car door slams", {
    varyF: 2,
    varyG: 1,
    layers: [
      { wave: "noise", hp: 2200, a: 0.001, d: 0.01, shape: -6, gain: 0.45 },
      { wave: "modal", freq: 95, modes: [1, 2.1, 3.5, 5.4], a: 0.001, d: 0.2, shape: -4, drive: 1 },
      { wave: "pink", lp: 480, a: 0.001, d: 0.12, shape: -5, drive: 1.4, gain: 0.75 },
      { wave: "noise", bp: 1600, q: 1.5, at: 0.035, a: 0.001, d: 0.04, shape: -5, gain: 0.28 },
    ],
  }],
  "backup-beep": ["Reversing alarm: two beeps", {
    vary: 0.04,
    layers: [
      { wave: "square", freq: 1240, a: 0.006, h: 0.16, d: 0.04, shape: 1, lp: 3800 },
      { wave: "square", freq: 1240, at: 0.36, a: 0.006, h: 0.16, d: 0.04, shape: 1, lp: 3800 },
    ],
  }],
  "car-pass": ["A car drives past: the pitch rises, then falls", {
    vary: 0.25,
    varyF: 2,
    layers: [
      { wave: "saw", freq: 70, to: 150, sweep: 0.32, lp: 850, kt: 0.5, drive: 1.1, a: 0.04, d: 0.28, shape: -3 },
      { wave: "saw", freq: 155, to: 62, sweep: 0.45, at: 0.28, lp: 700, kt: 0.5, drive: 1, a: 0.02, d: 0.42, shape: -3, gain: 0.85 },
      { wave: "noise", bp: 700, bpTo: 1900, q: 1, a: 0.06, h: 0.2, d: 0.3, shape: -3, gain: 0.4 },
      { wave: "brown", lp: 240, a: 0.04, h: 0.25, d: 0.35, gain: 0.32 },
    ],
  }],
  "engine-stop": ["Engine sputters and dies", {
    vary: 0.3,
    layers: [
      { wave: "saw", freq: 58, to: 26, curve: 2, lp: 550, vib: [8, 1.2], drive: 1.4, a: 0.01, h: 0.28, d: 0.22, shape: -3 },
      { wave: "brown", lp: 280, a: 0.01, h: 0.25, d: 0.18, gain: 0.35 },
      ...[0.16, 0.28, 0.4].map((at, i) => ({ wave: "saw" as const, freq: 42, to: 22, lp: 400, at, a: 0.004, d: 0.055, shape: -4, drive: 1.6, gain: 0.45 - i * 0.1 })),
    ],
  }],
  "tire-skid": ["Short locked-brake skid: grit, then a chirp", {
    vary: 0.45,
    varyF: 2,
    layers: [
      { wave: "brown", lp: 650, a: 0.012, d: 0.22, shape: -4, drive: 1, gain: 0.65 },
      { wave: "noise", bp: 850, q: 1.6, a: 0.015, h: 0.07, d: 0.1, shape: -3, gain: 0.75 },
      { wave: "noise", bp: 2600, q: 7, at: 0.05, a: 0.02, h: 0.06, d: 0.08, shape: -3, gain: 0.4 },
    ],
  }],
  "race-light": ["Start-light beep (ready, set): play three times then countdown-go", {
    vary: 0.02,
    layers: [
      { wave: "square", duty: 0.5, freq: 880, a: 0.002, h: 0.18, d: 0.05, shape: 1, lp: 3500 },
      { wave: "sine", freq: 1760, a: 0.002, h: 0.18, d: 0.05, shape: 1, gain: 0.3 },
    ],
  }],
});
