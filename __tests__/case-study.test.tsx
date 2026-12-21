import { render, screen } from "@testing-library/react";
import { CaseStudy } from "@/components/case-study";
import type { Project } from "@/content/site";

vi.mock("next/link", () => ({ default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a> }));

const fixture: Project = {
  slug: "fixture",
  index: "01",
  domain: "Agents & orchestration",
  title: "Research agent with verifiable outputs",
  tagline: "A multi-agent pipeline whose every step is schema-validated.",
  status: "live",
  year: "2026",
  problem: "Free-form agent output could not be evaluated automatically.",
  approach: ["Constrained outputs with Pydantic schemas"],
  architecture: ["FastAPI orchestrator", "Worker pool"],
  evaluation: "Held-out eval set with LLM-as-a-judge calibrated against humans.",
  metrics: [{ value: "94%", label: "Schema validity" }],
  lessons: ["Retries hide flaky tools — log them."],
  stack: ["Python", "FastAPI"],
  links: [{ label: "GitHub", href: "https://github.com/x/y" }],
  form: "graph",
};

describe("CaseStudy template", () => {
  it("renders every documented section, metrics and links", () => {
    render(<CaseStudy project={fixture} next={{ ...fixture, slug: "next", status: "soon", domain: "Retrieval & knowledge" }} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(fixture.title);
    for (const h of ["The problem", "How I went about it", "How it’s built", "How I tested it", "What broke, what I learned"]) {
      expect(screen.getByRole("heading", { name: h })).toBeInTheDocument();
    }
    expect(screen.getByText("94%")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", "https://github.com/x/y");
    // A next slot that is still in preparation links back to the work section.
    expect(screen.getByRole("link", { name: /Retrieval & knowledge/ })).toHaveAttribute("href", "/#work");
  });

  it("omits sections that have no content", () => {
    render(<CaseStudy project={{ ...fixture, lessons: undefined, architecture: [] }} />);
    expect(screen.queryByRole("heading", { name: "How it’s built" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "What broke, what I learned" })).toBeNull();
  });
});
