import type { Diagram, DiagramNode } from "@/content/site";

/**
 * Architecture diagram as plain SVG, drawn from data. Columns are stages,
 * edges are cubic curves between them (or straight drops inside a column).
 * Monochrome and theme-aware: every colour is a CSS variable.
 *
 * The node kinds carry the one idea a reviewer should take away: where the
 * model is used, where plain code decides, and where something checks it.
 */

const W = 1240;
const PAD_X = 20;
const NODE_W = 146;
const TOP = 76;
/** Long edges travel along lanes above the nodes, one lane each. */
const LANE = 56;
const GAP_Y = 26;
const LINE = 13;

/** Mono at 10.5px is ~6.3px a character: 20 fit inside a node with its padding. */
function wrap(text: string, max = 20): string[] {
  const out: string[] = [];
  let cur = "";
  for (const word of text.split(" ")) {
    if ((cur + " " + word).trim().length > max && cur) {
      out.push(cur);
      cur = word;
    } else cur = `${cur} ${word}`.trim();
  }
  if (cur) out.push(cur);
  return out.slice(0, 3);
}

const nodeH = (n: DiagramNode) => 34 + (n.sub ? wrap(n.sub).length * LINE : 0);

type Placed = DiagramNode & { x: number; y: number; h: number; col: number };

function layout(d: Diagram) {
  const step = (W - PAD_X * 2 - NODE_W) / Math.max(d.columns.length - 1, 1);
  const heights = d.columns.map((c) => c.nodes.reduce((s, n) => s + nodeH(n), 0) + GAP_Y * (c.nodes.length - 1));
  const inner = Math.max(...heights);
  const placed = new Map<string, Placed>();
  d.columns.forEach((c, ci) => {
    let y = TOP + (inner - (heights[ci] ?? 0)) / 2;
    for (const n of c.nodes) {
      const h = nodeH(n);
      placed.set(n.id, { ...n, x: PAD_X + ci * step, y, h, col: ci });
      y += h + GAP_Y;
    }
  });
  return { placed, height: TOP + inner + 24, step };
}

function Node({ n }: { n: Placed }) {
  const ai = n.kind === "ai";
  const fill = ai ? "var(--fg)" : n.kind === "data" ? "var(--bg-2)" : "var(--bg)";
  const text = ai ? "var(--bg)" : "var(--fg)";
  const sub = ai ? "var(--bg)" : "var(--fg-3)";
  return (
    <g>
      <rect
        x={n.x}
        y={n.y}
        width={NODE_W}
        height={n.h}
        rx={n.kind === "user" ? 18 : 10}
        fill={fill}
        stroke={ai ? "var(--fg)" : "var(--line-2)"}
        strokeDasharray={n.kind === "check" ? "4 3" : undefined}
        strokeWidth={1.2}
      />
      <text x={n.x + 14} y={n.y + 21} fill={text} fontSize={13} fontWeight={600} letterSpacing="-0.01em">
        {n.label}
      </text>
      {n.sub &&
        wrap(n.sub).map((l, i) => (
          <text key={l} x={n.x + 14} y={n.y + 38 + i * LINE} fill={sub} fillOpacity={ai ? 0.72 : 1} fontSize={10.5} fontFamily="var(--font-mono), ui-monospace, monospace">
            {l}
          </text>
        ))}
    </g>
  );
}

export function ArchitectureDiagram({ diagram: d, title }: { diagram: Diagram; title: string }) {
  const { placed, height } = layout(d);
  const id = `arrow-${title.replace(/\W/g, "")}`;

  return (
    <figure className="overflow-hidden rounded-[20px] border border-line-2 bg-bg">
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${String(W)} ${String(height)}`}
          className="block h-auto w-full min-w-[760px]"
          role="img"
          aria-labelledby={`${id}-t`}
        >
          <title id={`${id}-t`}>{`${title} architecture: ${d.columns.map((c) => `${c.title} (${c.nodes.map((n) => n.label).join(", ")})`).join(" → ")}`}</title>
          <defs>
            <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="var(--fg-3)" />
            </marker>
          </defs>

          {d.columns.map((c, i) => {
            const first = placed.get(c.nodes[0]?.id ?? "");
            return first ? (
              <text key={c.title} x={first.x} y={20} fill="var(--fg-3)" fontSize={10.5} letterSpacing="0.12em" fontFamily="var(--font-mono), ui-monospace, monospace">
                {`${String(i + 1).padStart(2, "0")} ${c.title.toUpperCase()}`}
              </text>
            ) : null;
          })}

          {(() => {
            let lanes = 0;
            return d.edges.map(([from, to, label]) => {
              const a = placed.get(from);
              const b = placed.get(to);
              if (!a || !b) return null;
              let path: string;
              let lx: number;
              let ly: number;
              let anchor: "start" | "middle" = "middle";
              if (a.col === b.col) {
                const x = a.x + NODE_W / 2;
                path = `M${String(x)} ${String(a.y + a.h)} L${String(x)} ${String(b.y - 3)}`;
                lx = x + 8;
                ly = (a.y + a.h + b.y) / 2 + 4;
                anchor = "start";
              } else if (b.col - a.col > 1) {
                // Skip over the columns in between instead of crossing their nodes.
                const lane = LANE - lanes * 11;
                lanes++;
                const x1 = a.x + NODE_W;
                const y1 = a.y + a.h / 2;
                const x2 = b.x - 3;
                const y2 = b.y + b.h / 2;
                const ga = x1 + 16;
                const gb = x2 - 16;
                const r = 8;
                path = [
                  `M${String(x1)} ${String(y1)}`,
                  `L${String(ga - r)} ${String(y1)}`,
                  `Q${String(ga)} ${String(y1)} ${String(ga)} ${String(y1 - r)}`,
                  `L${String(ga)} ${String(lane + r)}`,
                  `Q${String(ga)} ${String(lane)} ${String(ga + r)} ${String(lane)}`,
                  `L${String(gb - r)} ${String(lane)}`,
                  `Q${String(gb)} ${String(lane)} ${String(gb)} ${String(lane + r)}`,
                  `L${String(gb)} ${String(y2 - r)}`,
                  `Q${String(gb)} ${String(y2)} ${String(gb + r)} ${String(y2)}`,
                  `L${String(x2)} ${String(y2)}`,
                ].join(" ");
                lx = (ga + gb) / 2;
                ly = lane - 4;
              } else {
                const x1 = a.x + NODE_W;
                const y1 = a.y + a.h / 2;
                const x2 = b.x - 3;
                const y2 = b.y + b.h / 2;
                const dx = Math.max((x2 - x1) / 2, 24);
                path = `M${String(x1)} ${String(y1)} C${String(x1 + dx)} ${String(y1)}, ${String(x2 - dx)} ${String(y2)}, ${String(x2)} ${String(y2)}`;
                lx = (x1 + x2) / 2;
                ly = (y1 + y2) / 2 - 6;
              }
              return (
                <g key={`${from}-${to}`}>
                  <path d={path} fill="none" stroke="var(--fg-4)" strokeWidth={1.2} markerEnd={`url(#${id})`} />
                  {label && (
                    <text
                      x={lx}
                      y={ly}
                      textAnchor={anchor}
                      fill="var(--fg-3)"
                      fontSize={10}
                      fontFamily="var(--font-mono), ui-monospace, monospace"
                      paintOrder="stroke"
                      stroke="var(--bg)"
                      strokeWidth={4}
                    >
                      {label}
                    </text>
                  )}
                </g>
              );
            });
          })()}

          {[...placed.values()].map((n) => (
            <Node key={n.id} n={n} />
          ))}
        </svg>
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line px-5 py-3 text-xs text-fg-3">
        <Legend swatch="bg-fg border-fg" label="Model call" />
        <Legend swatch="border-line-2" label="Plain code, decides" />
        <Legend swatch="border-dashed border-line-2" label="Check, guardrail or eval" />
        <Legend swatch="bg-bg-2 border-line-2" label="Data" />
        {d.note && <span className="w-full text-fg-3 md:ml-auto md:w-auto">{d.note}</span>}
      </figcaption>
    </figure>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className={`inline-block h-3 w-5 rounded-[4px] border ${swatch}`} />
      {label}
    </span>
  );
}
