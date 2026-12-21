import { progressToMorph } from "@/components/sections/work";
import { backgroundOut } from "@/lib/three/stage";

vi.mock("@/components/canvas/work-canvas", () => ({ WorkCanvas: () => null }));

describe("progressToMorph", () => {
  it("holds each form before transitioning and ends on the last one", () => {
    expect(progressToMorph(0)).toBe(0);
    expect(progressToMorph(0.15)).toBe(0); // hold on form 0
    expect(progressToMorph(0.4)).toBe(1); // hold on form 1
    expect(progressToMorph(1)).toBe(2);
  });

  it("is monotonic", () => {
    let prev = -1;
    for (let p = 0; p <= 1; p += 0.01) {
      const m = progressToMorph(p);
      expect(m).toBeGreaterThanOrEqual(prev);
      prev = m;
    }
  });
});

describe("backgroundOut", () => {
  it("predicts the composer lift that the final pass calibrates away", () => {
    // Measured in Chrome: #0a0a0a clears to ≈40/255 through ACES + sRGB at exposure .95.
    expect(Math.round(backgroundOut(0x0a0a0a, 0.95) * 255)).toBeGreaterThanOrEqual(36);
    expect(Math.round(backgroundOut(0x0a0a0a, 0.95) * 255)).toBeLessThanOrEqual(44);
    expect(backgroundOut(0xf4f4f2, 0.95)).toBeLessThan(0.957);
  });
});
