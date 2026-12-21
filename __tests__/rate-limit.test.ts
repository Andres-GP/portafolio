import { createRateLimiter } from "@/lib/rate-limit";

describe("createRateLimiter", () => {
  it("allows up to the limit inside the window, then blocks", () => {
    const rl = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect([rl.hit("a", 0), rl.hit("a", 10), rl.hit("a", 20)]).toEqual([false, false, true]);
    expect(rl.hit("b", 20)).toBe(false);
  });

  it("frees the key once the window slides past old hits", () => {
    const rl = createRateLimiter({ limit: 1, windowMs: 1000 });
    rl.hit("a", 0);
    expect(rl.hit("a", 500)).toBe(true);
    expect(rl.hit("a", 1600)).toBe(false);
  });

  it("prunes stale keys so memory stays bounded", () => {
    const rl = createRateLimiter({ limit: 5, windowMs: 1000, maxKeys: 10 });
    for (let i = 0; i < 10; i += 1) rl.hit(`ip-${i}`, 0);
    expect(rl.size()).toBe(10);
    rl.hit("fresh", 5000);
    expect(rl.size()).toBe(1);
  });
});
