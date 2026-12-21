import { existsSync } from "node:fs";
import path from "node:path";
import { archive, experience, nav, profile, projects, skills } from "@/content/site";

describe("site content", () => {
  it("has exactly three AI project slots with unique slugs and forms", () => {
    expect(projects).toHaveLength(3);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(3);
    expect(new Set(projects.map((p) => p.form)).size).toBe(3);
  });

  it("requires the case-study essentials on every live project", () => {
    projects
      .filter((p) => p.status === "live")
      .forEach((p) => {
        expect(p.problem, `${p.slug}.problem`).toBeTruthy();
        expect(p.metrics?.length, `${p.slug}.metrics`).toBeGreaterThan(0);
      });
  });

  it("points every archive card at an existing optimized image", () => {
    archive.forEach((a) => {
      for (const w of [640, 1200]) expect(existsSync(path.join("public/previews", `${a.image}-${w}.webp`)), `${a.image}-${w}`).toBe(true);
      expect(a.github).toMatch(/^https:\/\/github\.com\//);
    });
  });

  it("ships both sizes of the profile photo", () => {
    for (const w of [240, 480]) expect(existsSync(path.join("public", `me-${w}.webp`))).toBe(true);
    expect(profile.photo.srcSet).toContain("/me-480.webp 480w");
  });

  it("keeps em dashes out of the visible copy (dates excluded)", () => {
    const copy = JSON.stringify({ profile, projects, experience: experience.map(({ period, ...j }) => j), archive, skills });
    expect(copy).not.toContain("—");
  });

  it("ships the résumé PDF that the nav links to", () => {
    expect(existsSync(path.join("public", profile.cv))).toBe(true);
  });

  it("keeps experience in reverse-chronological order", () => {
    expect(experience[0].company).toBe("Alphaca Capital");
    expect(experience.at(-1)?.company).toBe("A&L Software");
  });

  it("has nav targets, skills and https socials", () => {
    expect(nav.map((n) => n.id)).toEqual(["work", "method", "experience", "archive", "contact"]);
    expect(skills.every((g) => g.items.length > 0)).toBe(true);
    profile.socials.forEach((s) => expect(s.href).toMatch(/^https:\/\//));
  });
});
