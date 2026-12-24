import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ArchitectureDiagram } from "@/components/diagram";
import { openSource, projects } from "@/content/site";

describe("architecture diagrams", () => {
  for (const p of projects.filter((x) => x.status === "live")) {
    it(`${p.slug} has a diagram whose edges point at real nodes`, () => {
      expect(p.diagram).toBeDefined();
      if (!p.diagram) return;
      const ids = new Set(p.diagram.columns.flatMap((c) => c.nodes.map((n) => n.id)));
      expect(ids.size).toBe(p.diagram.columns.flatMap((c) => c.nodes).length);
      for (const [from, to] of p.diagram.edges) {
        expect(ids.has(from), `${from} exists`).toBe(true);
        expect(ids.has(to), `${to} exists`).toBe(true);
      }
      expect(p.diagram.columns.some((c) => c.nodes.some((n) => n.kind === "ai"))).toBe(true);
      expect(p.diagram.columns.some((c) => c.nodes.some((n) => n.kind === "check"))).toBe(true);
      const svg = renderToStaticMarkup(<ArchitectureDiagram diagram={p.diagram} title={p.title} />);
      expect(svg).toContain("<svg");
      expect(svg).toContain("architecture:");
    });
  }

  it("lists open source with working links", () => {
    expect(openSource.length).toBeGreaterThan(0);
    for (const o of openSource) for (const l of o.links) expect(l.href).toMatch(/^https:\/\//);
  });
});
