import { render, screen } from "@testing-library/react";
import { Archive } from "@/components/sections/archive";
import { archive } from "@/content/site";

describe("Archive cards", () => {
  beforeAll(() => {
    // framer-motion's useScroll needs these in jsdom.
    globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof IntersectionObserver;
  });

  it("renders one accessible screenshot per project plus a decorative colour layer", () => {
    const { container } = render(<Archive />);
    for (const a of archive) expect(screen.getByAltText(`Screenshot of ${a.title}`)).toBeInTheDocument();
    const shots = container.querySelectorAll("[data-parallax]");
    expect(shots).toHaveLength(archive.length);
    shots.forEach((s) => {
      expect(s.querySelector(".shot-mono")).not.toBeNull();
      expect(s.querySelector(".shot-color")).toHaveAttribute("aria-hidden", "true");
      expect(s.querySelector(".shot-color")).toHaveAttribute("alt", "");
    });
  });

  it("points the hover button at the live demo, or the code when there is none", () => {
    const { container } = render(<Archive />);
    const ctas = Array.from(container.querySelectorAll<HTMLAnchorElement>(".shot-cta"));
    ctas.forEach((a, i) => {
      expect(a.href).toBe(archive[i].demo ?? archive[i].github);
      expect(a.tabIndex).toBe(-1);
    });
  });
});
