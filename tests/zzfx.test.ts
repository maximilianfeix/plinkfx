import { execFileSync } from "node:child_process";
import { describe, expect, test } from "vitest";
import { formatZzfx, translateZzfx } from "../src/zzfx.ts";
import type { Sound } from "../src/core/types.ts";

const run = (...args: string[]) => {
  try {
    const out = execFileSync(process.execPath, ["src/cli.ts", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    return { code: 0, out };
  } catch (e: any) {
    return { code: e.status as number, out: String(e.stdout ?? ""), err: String(e.stderr ?? "") };
  }
};

const tone: Sound = { vary: 0, layers: [{ wave: "sine", freq: 440, a: 0.01, h: 0.2, d: 0.1, shape: 1 }] };

describe("zzfx translation", () => {
  test("a plain sine becomes a ZzFXMicro array in function order", () => {
    const r = translateZzfx(tone);
    expect(r.drops).toEqual([]);
    expect(r.values).toBeTruthy();
    // volume, randomness 0, frequency, attack, sustain, release
    expect(r.values!.slice(0, 6)).toEqual([1, 0, 440, 0.01, 0.2, 0.1]);
    expect(r.values![5]).toBe(0.1); // release, omitted below because it is the ZzFX default
    expect(r.values![6]).toBe(0); // sine
    expect(r.values![7]).toBe(1); // normal curve
    expect(formatZzfx(r.values!)).toBe("[,0,440,.01,.2]");
  });

  test("a square is shapeCurve 0, and a sweep is a linear kHz/s slide with a note", () => {
    const r = translateZzfx({
      vary: 0,
      layers: [{ wave: "square", freq: 520, to: 260, a: 0.001, d: 0.06, shape: 1 }],
    });
    expect(r.drops).toEqual([]);
    expect(r.notes.length).toBeGreaterThan(0);
    expect(r.values![6]).toBe(0);
    expect(r.values![7]).toBe(0);
    // (260-520) / 0.061s / 1000 ≈ -4.262 kHz/s. Attack is clamped to 1 ms, so the span is 0.061.
    expect(r.values![8]).toBeCloseTo((260 - 520) / 0.061 / 1000, 2);
  });

  test("layered sounds and filters are refused as faithful", () => {
    const coin = translateZzfx({ layers: [{ wave: "square", freq: 988 }, { wave: "sine", freq: 1976 }], verb: [0.2, 0.12] });
    expect(coin.values).toBeNull();
    expect(coin.drops.join(" ")).toMatch(/2 layers/);

    const filtered = translateZzfx({ vary: 0, layers: [{ wave: "sine", freq: 800, hp: 400, a: 0.01, d: 0.1, shape: 1 }] });
    expect(filtered.values).toBeTruthy();
    expect(filtered.drops.join(" ")).toMatch(/high-pass/);

    const modal = translateZzfx({ layers: [{ wave: "modal", freq: 200, d: 0.2 }] });
    expect(modal.values).toBeNull();
    expect(modal.drops.join(" ")).toMatch(/modal/);
  });
});

describe("plinkfx zzfx", () => {
  test("prints an array for a one-oscillator recipe and exits 0", () => {
    const r = run("zzfx", JSON.stringify(tone));
    expect(r.code).toBe(0);
    expect(r.out.trim()).toBe("[,0,440,.01,.2]");
  });

  test("exits 1 for coin and says why, with no array to paste by mistake", () => {
    const r = run("zzfx", "coin");
    expect(r.code).toBe(1);
    expect(r.out).toBe("");
    expect(r.err).toMatch(/not a faithful/);
    expect(r.err).toMatch(/layers/);
    expect(r.err).not.toMatch(/zzfx/);
  });

  test("a filtered one-layer sound still prints the closest array and exits 1", () => {
    const r = run("zzfx", "hover");
    expect(r.code).toBe(1);
    expect(r.out.trim()).toMatch(/^\[/);
    expect(r.err).toMatch(/high-pass/);
  });
});
