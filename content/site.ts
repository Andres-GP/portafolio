/**
 * Single source of truth for every piece of copy on the site.
 * To publish a project: fill its fields in `projects` and set `status: "live"`.
 * Live projects get a case-study page at /work/[slug] automatically.
 */

export const profile = {
  name: "Andrés Felipe García Pedreros",
  short: "Andrés García",
  role: "AI Engineer",
  roles: ["AI Engineer", "Senior Full-Stack Engineer"],
  headline: "I build AI systems that don't fall apart in prod.",
  intro:
    "Hi, I'm Andrés. These days I mostly build LLM stuff end to end, agents that call tools, MCP servers, RAG over messy data, on Python/FastAPI or TypeScript/Next.js, always with proper CI/CD. I come from quant research so I'm a bit obsessed with measuring things: if I can't put a number on it I don't really trust it.",
  location: "Bogotá, Colombia",
  timezone: "America/Bogota",
  tzLabel: "UTC−5, same hours as the US basically",
  languages: "English C1 · Spanish native",
  availability: "Open to remote work, full-time or contract",
  email: "andresgarciapedreros@gmail.com",
  phone: "+57 305 879 7720",
  cv: "/Andres_Garcia_CV_AI_Engineer.pdf",
  photo: { src: "/me-240.webp", srcSet: "/me-240.webp 240w, /me-480.webp 480w", width: 240, height: 285 },
  url: "https://portafolio-coral-eta.vercel.app",
  socials: [
    { label: "GitHub", href: "https://github.com/Andres-GP" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/andres-felipe-garcia-pedreros/" },
  ],
  stats: [
    { value: 7, suffix: "", label: "Years writing software" },
    { value: 3, suffix: "", label: "LLM providers I run in prod" },
    { value: 50, suffix: "+", label: "Markets my pipeline refreshes weekly" },
    { value: 8, suffix: "", label: "Certs this year (yes, eight)" },
  ],
} as const;

export type ProjectStatus = "live" | "soon";
/** Node kinds say where the model is used, where code decides and where something checks. */
export type DiagramNode = { id: string; label: string; sub?: string; kind: "ai" | "code" | "check" | "data" | "user" };
export type Diagram = {
  columns: { title: string; nodes: DiagramNode[] }[];
  /** [from, to, label?]. Same-column edges drop straight down. */
  edges: [string, string, string?][];
  note?: string;
};
export type Metric = { value: string; label: string };
export type Project = {
  slug: string;
  index: string;
  /** Domain the slot covers; shown even while the case study is in preparation. */
  domain: string;
  title: string;
  tagline: string;
  status: ProjectStatus;
  year?: string;
  role?: string;
  problem?: string;
  approach?: string[];
  architecture?: string[];
  evaluation?: string;
  metrics?: Metric[];
  lessons?: string[];
  stack: string[];
  links?: { label: string; href: string }[];
  /** Live app, embedded on the case study so people can poke at it right there. */
  demo?: { url: string; embed: string };
  /** Each AI engineering technique used, and what it does in this project. */
  aiEngineering?: { what: string; how: string }[];
  /** Architecture diagram shown in the "How it's built" block. */
  diagram?: Diagram;
  /** 3D form the shared particle system takes while this project is in view. */
  form: "graph" | "manifold" | "lattice";
};

export const projects: Project[] = [
  {
    slug: "gapless",
    index: "01",
    domain: "Agents & orchestration",
    title: "Gapless",
    tagline: "Colombian pension records have holes nobody warns you about. Drop the PDF and see every missing month, how many weeks it costs you, and a letter to claim them back.",
    status: "live",
    year: "2026",
    role: "Solo, from design to deploy",
    problem:
      "In Colombia your pension depends on the weeks you contributed, and the record Colpensiones keeps often has months missing, from employers that paid late or never paid. Checking it means reading a long table full of codes and doing the math yourself, so most people just dont, and find out when they try to retire. The document also has your ID number, your salary and every employer you had, so sending it to some random server is not great either.",
    approach: [
      "A deterministic engine does all the math in the browser: gaps, short months, two jobs at once, weeks at stake. No model ever computes a number.",
      "A plain table parser reads the PDF first and checks itself against the total weeks printed on the document. Only when that fails does it offer AI.",
      "Before anything leaves the browser, ID numbers, names, emails, phones and salaries get swapped for tokens, and you see the exact text that would be sent.",
      "Gemini extracts the rows with structured output and a self-check against the same total. Retries with backoff for the free tier rate limits.",
      "It reads the real Colpensiones report too, wrapped names and all, and says why a month didnt count: the employer owes it, the payment covered another month, the money is in another fund.",
      "Then the part people actually need: a letter that asks for something different per cause, the date they have to answer by in Colombian working days, and a tutela if they dont.",
      "A tool-calling assistant explains the findings and drafts the correction letter. A guardrail checks that every number it writes came from the engine, and retries once if not.",
    ],
    architecture: [
      "Turborepo monorepo: core (pure TypeScript engine), ai (provider-agnostic LLM layer, redaction, agent), evals, and the Next.js app.",
      "PDF parsed client side with pdf.js, including the password prompt (its the cedula). Strict CSP so the page can only talk to its own API.",
      "Two API routes, both validated with Zod and rate limited per IP, with per-request traces (calls, tokens, latency, cost) shown in the UI.",
      "A three.js calendar in the hero, one instanced mesh, paused when off screen.",
      "Gitflow with release branches, CI on every push, previews on every PR, production on main. Runs at zero cost.",
      "Traces go to my own Langfuse on Oracle Cloud free tier, but only counts and timings. The pension stuff never leaves, not even there.",
    ],
    evaluation:
      "Extraction is scored against synthetic records generated with known gaps, so the ground truth is exact. The first real run got 64% row recall and 4 of 10 documents failed silently, rate limits I wasnt catching. After adding retries and reporting failures in the eval itself it went to 100% precision and 100% recall, and the self-check passes on every document. The engine has its own unit tests with coverage gates.",
    metrics: [
      { value: "100%", label: "Rows recalled in the extraction eval" },
      { value: "0", label: "Bytes of your PDF that leave the browser" },
      { value: "$0", label: "To run it, per month" },
      { value: "64→100", label: "Recall before and after fixing retries" },
    ],
    lessons: [
      "The eval caught a failure the demo never showed. Without it I would of shipped a 64% reader thinking it worked.",
      "Deterministic first, AI as the fallback, made the privacy story simple and the numbers trustworthy.",
      "The first comment I got on Reddit was basically that a free AI chat already does this. Fair. So I went after what a chat cant do for you, reading the official report without a model, the deadlines and the legal steps after the letter.",
      "Showing people the redacted text before sending it does more for trust than any privacy policy.",
    ],
    stack: ["TypeScript", "Next.js", "Gemini", "Structured output", "Tool calling", "PII redaction", "Evals", "OpenTelemetry", "Langfuse", "three.js", "Vitest"],
    links: [
      { label: "Open the app", href: "https://gapless-co.vercel.app" },
      { label: "Code on GitHub", href: "https://github.com/Andres-GP/gapless" },
    ],
    demo: { url: "https://gapless-co.vercel.app", embed: "https://gapless-co.vercel.app/?ejemplo" },
    aiEngineering: [
      { what: "Provider-agnostic LLM layer", how: "Everything talks to one Llm interface with adapters for Gemini and any OpenAI-compatible API (Ollama, OpenRouter, vLLM). Swapping the model is config, not a rewrite. Runs on Gemini 3.5 Flash-Lite free tier." },
      { what: "PII redaction", how: "IDs, names, emails, phones and salaries become tokens in the browser, you see the redacted text, and the server redacts again before the model call as defense in depth. Tokens get restored after." },
      { what: "Structured output + self-correction", how: "Extraction returns JSON validated with Zod. If it is invalid, or the rows dont add up to the weeks printed on the PDF, the error goes back to the model and it tries again." },
      { what: "Tool-calling agent", how: "The assistant answers through three tools on top of the deterministic engine (analyze the history, list the evidence to attach, draft the correction letter), so it explains numbers instead of making them." },
      { what: "Grounding guardrail", how: "Every number in the answer has to appear in a tool result. If one doesnt, one retry with feedback, then the UI flags the answer." },
      { what: "Retries with backoff", how: "Transient errors (429, 5xx, timeouts) get exponential backoff with jitter. This was the fix that took recall from 64% to 100%." },
      { what: "Evals in CI", how: "Synthetic pension records with known gaps give exact ground truth. Row precision and recall plus the self-check, run as a GitHub Actions workflow with a report." },
      { what: "Observability", how: "Every request is traced (calls, tokens, latency, cost) and shown in the UI, and exported over OpenTelemetry to my self-hosted Langfuse. Metadata only, no pension data." },
    ],
    diagram: {
      columns: [
        { title: "Browser", nodes: [
          { id: "pdf", label: "Your PDF", sub: "never leaves the browser", kind: "user" },
          { id: "parse", label: "Table parser", sub: "pdf.js, no model", kind: "code" },
        ] },
        { title: "Check", nodes: [
          { id: "weeks", label: "Weeks check", sub: "rows vs. total printed on the PDF", kind: "check" },
          { id: "redact", label: "Redaction", sub: "IDs, names, salaries become tokens", kind: "code" },
        ] },
        { title: "Fallback", nodes: [
          { id: "eval", label: "Extraction eval", sub: "synthetic records, 100% recall", kind: "check" },
          { id: "gemini", label: "Gemini extraction", sub: "structured output, retries, self-check", kind: "ai" },
        ] },
        { title: "Engine", nodes: [
          { id: "engine", label: "Gap engine", sub: "deterministic math, unit tested", kind: "code" },
        ] },
        { title: "Explain", nodes: [
          { id: "agent", label: "Assistant", sub: "tool calling over the findings", kind: "ai" },
          { id: "guard", label: "Number guardrail", sub: "retry once, then flag", kind: "check" },
        ] },
        { title: "You get", nodes: [
          { id: "out", label: "Findings", sub: "timeline, weeks at stake", kind: "user" },
          { id: "letter", label: "Claim letter", sub: "ready to file", kind: "user" },
          { id: "lf", label: "Langfuse traces", sub: "timings only, self-hosted on OCI", kind: "data" },
        ] },
      ],
      edges: [
        ["pdf", "parse"],
        ["parse", "weeks", "rows"],
        ["weeks", "redact", "if it fails"],
        ["weeks", "engine", "passes"],
        ["redact", "gemini", "tokens"],
        ["eval", "gemini", "scores"],
        ["gemini", "engine", "rows"],
        ["engine", "agent", "findings"],
        ["agent", "guard"],
        ["guard", "out", "verified"],
        ["guard", "letter"],
        ["guard", "lf"],
      ],
      note: "The model only reads and explains. Every number comes from the engine.",
    },
    form: "graph",
  },
  {
    slug: "duediligente",
    index: "02",
    domain: "Retrieval & knowledge",
    title: "DueDiligente",
    tagline: "A credit report on a Colombian company costs more than most small businesses want to pay. This one searches 44,499 companies and answers in plain Spanish, with every number cited to the official filing.",
    status: "live",
    year: "2026",
    role: "Solo, from design to deploy",
    problem:
      "Before giving a client 90 days of credit or signing with a supplier, you want to know if they can pay. The data is public, Supersociedades publishes the financial statements of about 44,000 companies, but it comes as huge long-format tables with broken accents and amounts in thousands of pesos. In practice people pay per report or just trust their gut.",
    approach: [
      "Ratios, growth and risk signals are plain code with fixed thresholds and the formula visible. The model only writes, it never calculates.",
      "A risk model says how many companies with similar figures ended up in insolvency within two years, and what pushes the number up or down. Open insolvency cases come from the official monthly list and show first.",
      "You can paste up to 50 clients at once and see what changed since last time. The list is saved in your browser, not on my side.",
      "Hybrid search: BM25 over name, sector and description, typo tolerant, fused with a semantic ranking over sector embeddings using reciprocal rank fusion. Cities in the query become filters, a NIT wins outright.",
      "An agent with three tools (search, company report, compare) answers questions and keeps context for follow ups.",
      "Two guardrails: every number in the answer must exist in a tool result, and every filing it cites must be real. If not it gets one retry, then the UI flags it.",
      "An LLM judge scores answers for faithfulness to the evidence, answering the question and clarity.",
    ],
    architecture: [
      "Turborepo monorepo: core (data client, filings, ratios, signals, search), ai (embeddings, agent, guardrails, judge), evals and the Next.js app.",
      "Financial statements read live from the open data API, with an LRU cache that never caches failures. The company index is a 2.3 MB gzip built from the cover pages.",
      "A monthly workflow rebuilds the index and opens a PR, so new data goes through the same retrieval gate as code.",
      "Fixed the source data on the way: accents stored as U+FFFD get repaired, and the money unit was checked against a known company.",
      "Every company as a point in a three.js galaxy grouped by sector, a search lights up the sectors it found.",
      "Every question is a trace in my self-hosted Langfuse on Oracle Cloud: tool calls, tokens, latency and a grounded score. Sent after the response so it never slows anyone down.",
    ],
    evaluation:
      "The retrieval gate runs on every push: 1,000 queries generated from the real index (exact names, casual names, one typo, NIT, first two words) plus 25 sector queries. CI fails if recall drops. The first run only got 84.5% on exact names, which exposed three bugs: city names split on hyphens so LA-JAGUA became a filter for LA, names made only of stopwords, and no exact match boost. Answer evals run on demand against live filings, ground truth computed from the filing itself. The risk model was tested on three years it had never seen, with 1,328 real insolvencies: AUC 0.84 against 0.75 for Altman's Z, the classic formula. The riskiest 10% of companies holds 51% of the cases.",
    metrics: [
      { value: "100%", label: "Recall@1 on exact names and NITs" },
      { value: "0.84", label: "Risk model AUC on unseen years, Altman's Z gets 0.75" },
      { value: "44,499", label: "Companies indexed" },
      { value: "$0", label: "To run it, per month" },
    ],
    lessons: [
      "The eval found three real bugs on day one that I never would have noticed clicking around.",
      "Open government data is never clean. Half the work was making the numbers trustworthy before any AI touched them.",
      "Citing the source for every number is what makes people actually believe an LLM answer.",
    ],
    stack: ["TypeScript", "Next.js", "Gemini", "Embeddings", "BM25", "Hybrid search", "Agents", "LLM-as-a-judge", "Risk model", "Evals", "OpenTelemetry", "Langfuse"],
    links: [
      { label: "Open the app", href: "https://duediligente.vercel.app" },
      { label: "How the risk model works", href: "https://duediligente.vercel.app/metodo" },
      { label: "Example: Bavaria", href: "https://duediligente.vercel.app/empresa/860005224" },
      { label: "Code on GitHub", href: "https://github.com/Andres-GP/duediligente" },
    ],
    demo: { url: "https://duediligente.vercel.app", embed: "https://duediligente.vercel.app/empresa/860005224" },
    aiEngineering: [
      { what: "Hybrid retrieval (RAG)", how: "BM25 over names, sectors and descriptions, typo tolerant, fused with semantic ranking over gemini-embedding-001 sector embeddings using reciprocal rank fusion. City filters and exact NIT match on top." },
      { what: "Retrieval eval as a CI gate", how: "1,025 queries generated from the real index (exact, casual, typo, NIT, sector). Recall@1 and @5 are measured on every push and the build fails if they drop." },
      { what: "Tool-calling agent with memory", how: "Three tools (search, company report, compare) over live filings, and the conversation history so follow up questions work." },
      { what: "Two guardrails", how: "Every number must exist in a tool result and every cited filing id must be real. One retry with feedback, then the UI flags it." },
      { what: "LLM-as-a-judge", how: "A second model scores answers on faithfulness to the evidence, answering the question and clarity, against ground truth computed from the filing itself." },
      { what: "Insolvency risk model", how: "Trained on public filings joined with the official insolvency lists, always tested on later years than it learned from. Every score comes with what raises it and what lowers it. The app is open source, the training code, the weights and the labelled data are not." },
      { what: "Deterministic finance", how: "Ratios and risk signals are code with fixed thresholds and visible formulas. The model writes, it never calculates." },
      { what: "Provider-agnostic, retries", how: "Same Llm interface and backoff as the others, so the agent runs on Gemini free tier or any OpenAI-compatible model." },
      { what: "Observability", how: "Each question is traced (agent span, every model call, every tool call with arguments, grounded score) and exported over OpenTelemetry to my self-hosted Langfuse, after the response." },
    ],
    diagram: {
      columns: [
        { title: "Data", nodes: [
          { id: "idx", label: "Company index", sub: "44,499 companies, rebuilt monthly", kind: "data" },
          { id: "sup", label: "Supersociedades", sub: "filings, open data API", kind: "data" },
        ] },
        { title: "Retrieve", nodes: [
          { id: "bm25", label: "BM25 search", sub: "names, typo tolerant", kind: "code" },
          { id: "emb", label: "Sector embeddings", sub: "semantic ranking", kind: "ai" },
        ] },
        { title: "Fuse", nodes: [
          { id: "rrf", label: "Rank fusion", sub: "RRF, city filters, NIT wins", kind: "code" },
          { id: "gate", label: "Retrieval gate", sub: "1,025 queries, fails CI on drop", kind: "check" },
        ] },
        { title: "Facts", nodes: [
          { id: "fin", label: "Ratios & signals", sub: "fixed thresholds, formula shown", kind: "code" },
        ] },
        { title: "Agent", nodes: [
          { id: "agent", label: "Analyst agent", sub: "search, report, compare", kind: "ai" },
          { id: "guard", label: "Two guardrails", sub: "numbers and filing ids must exist", kind: "check" },
        ] },
        { title: "Answer", nodes: [
          { id: "ans", label: "Cited answer", sub: "every number with its filing", kind: "user" },
          { id: "judge", label: "LLM judge", sub: "faithfulness, relevance, clarity", kind: "check" },
          { id: "lf", label: "Langfuse traces", sub: "every call and tool, self-hosted on OCI", kind: "data" },
        ] },
      ],
      edges: [
        ["idx", "bm25"],
        ["idx", "emb"],
        ["bm25", "rrf"],
        ["emb", "rrf"],
        ["rrf", "gate", "measured by"],
        ["sup", "fin", "filings"],
        ["rrf", "agent", "candidates"],
        ["fin", "agent", "facts"],
        ["agent", "guard"],
        ["guard", "ans"],
        ["ans", "judge", "scored by"],
        ["guard", "lf", "spans"],
      ],
      note: "Ratios are code with visible formulas. The model writes, it never calculates.",
    },
    form: "manifold",
  },
  {
    slug: "trifecta",
    index: "03",
    domain: "Data pipelines & tool use",
    title: "Trifecta",
    tagline: "The stock exchanges of Colombia, Chile and Peru are merging, but their companies still report to three regulators in three formats. This puts the 244 biggest in one table, in dollars, and lets you ask questions about them.",
    status: "live",
    year: "2026",
    role: "Solo, from design to deploy",
    problem:
      "Colombia, Chile and Peru are merging their exchanges into one market called nuam, so soon a Colombian can buy a Chilean stock from a local broker. Fine, but try comparing Falabella with a Colombian retailer. Colombia publishes open data tables in thousands of pesos, Chile hands out XBRL files inside zips, Peru has a SOAP web service from another era. Different currencies, different formats, and no free place that puts them side by side.",
    approach: [
      "One schema for the three regulators. A parser per source: Socrata queries for Supersociedades, XBRL contexts for the CMF, the SMV SOAP service for Peru.",
      "Everything goes to dollars with one rule: income and profit at the average rate of the year, assets and debt at the year end rate. Same thing IFRS does when it consolidates a foreign subsidiary.",
      "Ratios are computed from the original currency, so they dont depend on the exchange rate at all.",
      "Seven years of history per company, with growth in dollars split into real growth, inflation and exchange rate. Of 115 companies that grew in dollars, 23 actually sell less.",
      "Six yes or no questions per company, tested on the past: when a company got 0 out of 6, 66% of the time it lost money the next year. With 6 out of 6, 2%.",
      "An agent with five tools (find, rank, compare, history, real growth) answers questions in Spanish over the same table. A guardrail checks every number in its answer against what the tools returned, retries once, then flags it.",
    ],
    architecture: [
      "Turborepo monorepo: data (schema, parsers, FX, ratios), ai (provider-agnostic LLM layer, tracing, the agent) and the Next.js app.",
      "The dataset is a 200 KB JSON built by a script and shipped with the app. 250 pages prerendered, only the analyst runs on demand. No database to pay for.",
      "A monthly GitHub Action rebuilds the data from the three regulators and opens a PR if anything changed.",
      "Chile was the fun one: every company writes its XBRL a bit different, prefixed or not, single or double quotes, two RUT schemes. The parser got tested against all of them.",
      "A three.js skyline in the hero, one block of buildings per country, height is revenue.",
      "Analyst calls and every eval case land in my self-hosted Langfuse on Oracle Cloud, with the eval checks as scores. Its free and fail-open, if it goes down the app doesnt care.",
    ],
    evaluation:
      "Every filing goes through a balance check before it enters the table: assets have to equal liabilities plus equity within 1%. All 244 pass. Getting there caught a unit bug in the Colombian revenue ranking (some rows were in pesos, not thousands) and two Chilean companies whose RUT just wasnt valid anymore. Peru uses an older industry code than Colombia, which put mining companies in the wrong sector until I added a second mapper. The agent has its own eval too: 16 questions built from the dataset itself (rankings, lookups, growth, head to head), so the right company and the right figure are exact. Each run scores the real agent on picking the right tool, landing on the right company, quoting the right number and keeping every number grounded, and CI blocks the change if any of those drops under its gate. Latest run on the Gemini free tier: 16 out of 16 on all four. The six questions were checked on 998 past cases, but only with companies that still report today, so the real loss rates are probably a bit higher. The parsers are tested against real files from each regulator.",
    metrics: [
      { value: "244/244", label: "Balance sheets that add up" },
      { value: "3", label: "Regulators, three formats, one schema" },
      { value: "998", label: "Past cases behind the six questions" },
      { value: "$0", label: "To run it, per month" },
    ],
    lessons: [
      "Comparing across countries is 80% plumbing. The AI part was the easy part, honestly.",
      "Colombian listed companies report to a regulator with no open data, so they are not in. I put that on the page instead of hiding it.",
      "A boring check like assets = liabilities + equity found more bugs than any fancy test.",
    ],
    stack: ["TypeScript", "Next.js", "Gemini", "Tool calling", "Agent evals", "OpenTelemetry", "Langfuse", "XBRL", "SOAP", "three.js"],
    links: [
      { label: "Open the app", href: "https://trifecta-latam.vercel.app" },
      { label: "Who really grew", href: "https://trifecta-latam.vercel.app/crecimiento" },
      { label: "Falabella in three countries", href: "https://trifecta-latam.vercel.app/comparar?ids=cl-90749000,co-900017447,pe-20100128056" },
      { label: "Code on GitHub", href: "https://github.com/Andres-GP/trifecta" },
    ],
    demo: { url: "https://trifecta-latam.vercel.app", embed: "https://trifecta-latam.vercel.app/" },
    aiEngineering: [
      { what: "Tool-calling agent", how: "Five tools (find, rank, compare, history, real growth) over a typed dataset of 244 companies, answering in Spanish. The tools do the filtering and math." },
      { what: "Grounding guardrail", how: "Every number in the answer is checked against what the tools returned. One retry with feedback, then the UI flags it." },
      { what: "Agent eval with ground truth", how: "16 questions built from the dataset itself, so the right company and figure are exact and move with the data. Scored on right tool, right company, right figure and grounded." },
      { what: "Eval gates in CI", how: "Runs on every PR that touches the agent, the eval or the data, and blocks it if a metric drops under its gate. Latest run: 16 of 16 on all four." },
      { what: "Eval traces with scores", how: "Each eval case becomes a public trace in my self-hosted Langfuse with its four checks as scores, grouped per run, so a regression can be opened and read." },
      { what: "Clean data before AI", how: "A balance check (assets = liabilities + equity) on every filing before it enters the table. The agent can only be as right as the data." },
      { what: "Provider-agnostic, retries, tracing", how: "Same Llm interface, backoff and OpenTelemetry export as the other two, with prompts and replies captured since the data is public." },
    ],
    diagram: {
      columns: [
        { title: "Regulators", nodes: [
          { id: "co", label: "Supersociedades", sub: "Colombia, Socrata JSON", kind: "data" },
          { id: "cl", label: "CMF", sub: "Chile, XBRL in zips", kind: "data" },
          { id: "pe", label: "SMV", sub: "Peru, SOAP service", kind: "data" },
        ] },
        { title: "Parse", nodes: [
          { id: "parse", label: "Three parsers", sub: "one schema", kind: "code" },
          { id: "fx", label: "FX rates", sub: "TRM, dólar observado, BCRP", kind: "data" },
        ] },
        { title: "Build", nodes: [
          { id: "usd", label: "To dollars", sub: "average for flows, year end for balances", kind: "code" },
          { id: "bal", label: "Balance check", sub: "assets = liabilities + equity, 244/244", kind: "check" },
        ] },
        { title: "Ship", nodes: [
          { id: "json", label: "trifecta.json", sub: "200 KB in the build, no DB", kind: "data" },
        ] },
        { title: "Use", nodes: [
          { id: "web", label: "Screener & pages", sub: "250 prerendered", kind: "user" },
          { id: "agent", label: "Analyst agent", sub: "five tools + number guardrail", kind: "ai" },
          { id: "eval", label: "Agent eval", sub: "16 questions, ground truth from data", kind: "check" },
          { id: "lf", label: "Langfuse traces", sub: "calls and eval scores, self-hosted on OCI", kind: "data" },
        ] },
      ],
      edges: [
        ["co", "parse"],
        ["cl", "parse"],
        ["pe", "parse"],
        ["parse", "usd"],
        ["fx", "usd"],
        ["usd", "bal"],
        ["bal", "json", "passes"],
        ["json", "web"],
        ["json", "agent"],
        ["agent", "eval", "gated by"],
        ["eval", "lf", "scores"],
      ],
      note: "Ratios use the original currency, so the exchange rate never touches them.",
    },
    form: "lattice",
  },
];

export type OpenSourceItem = { name: string; tagline: string; install?: string; points: string[]; stack: string[]; links: { label: string; href: string }[] };

/** Libraries other people (and agents) can install. */
export const openSource: OpenSourceItem[] = [
  {
    name: "sancocho",
    tagline: "Colombian financial open data, in one pot. A typed, tested Python library with an MCP server, so an AI agent can query it directly.",
    points: [
      "Supersociedades financial statements since 2015, insolvency cases, central bank series and the official dollar rate (TRM), behind one clean API.",
      "Ratios that know when a filing covers six months and not twelve, so nobody compares half a year with a full one.",
      "MCP server with ten tools, so Claude or any agent can pull the data without me writing glue code.",
      "100% test coverage on Python 3.11 to 3.14, mypy strict, and a weekly job that checks the real sources so format changes dont break anyone silently.",
    ],
    install: "pip install sancocho",
    stack: ["Python", "MCP", "httpx", "pandas", "uv", "mypy"],
    links: [
      { label: "Code", href: "https://github.com/Andres-GP/sancocho" },
      { label: "PyPI", href: "https://pypi.org/project/sancocho/" },
      { label: "Docs", href: "https://andres-gp.github.io/sancocho/" },
    ],
  },
  {
    name: "faro",
    tagline: "Self-hosted LLM observability for $0 a month. Langfuse on Oracle Cloud's free tier, so all my apps get real tracing without a vendor bill.",
    points: [
      "One Ampere machine provisioned with OpenTofu, Langfuse v4 squeezed into 12 GB with memory caps and a tuned ClickHouse, HTTPS by Caddy.",
      "Deploys are a git merge: the server pulls main every 5 minutes, so CI never needs a key to my box.",
      "CI boots the whole stack, sends a trace over OpenTelemetry and reads it back. The apps send theirs after the response, fail-open, so if it goes down nobody notices.",
    ],
    stack: ["OpenTofu", "OCI", "Langfuse", "OpenTelemetry", "Docker", "Caddy"],
    links: [{ label: "Code", href: "https://github.com/Andres-GP/faro" }],
  },
];

/** What every case study documents. Shown on slots that are still in preparation. */
export const caseStudyOutline = ["The problem", "How it's built", "How I tested it", "Results, cost, latency", "What broke & what I learned"];

export type Job = { company: string; role: string; period: string; place: string; points: string[]; tags: string[] };

export const experience: Job[] = [
  {
    company: "Alphaca Capital",
    role: "Founder & AI Engineer, quant research + LLM systems",
    period: "Jul 2025 – now",
    place: "Remote",
    points: [
      "Built AlphacaHub, an AI research platform (Electron + React on the front, Python/FastAPI behind). A multi-agent LLM pipeline comes up with trading ideas and filters them: 5 strategy families, 4 agent roles each (ideation, research, critique, screening).",
      "The agents don't write free-form code, they return YAML rules that follow a schema. A backtesting engine checks every one automatically, so each output is reproducible and you can actually measure it.",
      "You can swap the LLM provider (Gemini, OpenAI/Codex, Claude). Runs happen on GitHub Actions with retries and failure handling, because long multi-step runs fail in creative ways.",
      "Data layer that pulls in, validates and refreshes 50+ instruments every week. Whole thing runs on FastAPI + Supabase, web app with auth, execution on a VPS, CI/CD everywhere.",
    ],
    tags: ["Multi-agent", "Structured outputs", "FastAPI", "Supabase", "GitHub Actions"],
  },
  {
    company: "Freelance",
    role: "Senior Full-Stack & AI Engineer",
    period: "Jun 2025 – now",
    place: "Remote",
    points: [
      "LLM integrations and agent workflows with the Claude, Gemini and OpenAI APIs. Tool calling, structured outputs, MCP servers and RAG on top of client data.",
      "Backends in Python/FastAPI and Node.js, front ends in React/Next.js, deployed on AWS and OCI with GitHub Actions.",
      "I take projects from start to finish, scoping, picking the tech, talking with the client and getting it to production.",
      "I use AI tools every day (Claude Code, Codex, Cursor) but with a process: context, plan, small scoped changes, verify, review. Less bugs that way, honestly.",
    ],
    tags: ["Claude API", "MCP", "RAG", "AWS", "OCI"],
  },
  {
    company: "Globant",
    role: "Web UI Developer Ssr Adv, senior on some accounts",
    period: "Oct 2023 – Feb 2025",
    place: "Remote",
    points: [
      "Shipped production apps for big enterprise clients, working as the senior frontend dev on a few accounts (React, Next.js, AWS, Azure).",
      "Was the technical person clients talked to, turning what the business wanted into something we could build.",
      "Mentored teammates and pushed technical improvements across multi-cloud, micro-frontend and microservice setups.",
    ],
    tags: ["React", "Next.js", "AWS", "Azure", "Micro-frontends"],
  },
  {
    company: "Kovah",
    role: "Software Engineer",
    period: "Dec 2021 – Oct 2023",
    place: "Remote",
    points: [
      "Built, tested and sped up features for large production web apps (React, Redux, Redux-Saga, TypeScript) with a lot of async data flying around.",
      "Interviewed engineering candidates and worked with design and product to turn requirements into features we could ship.",
    ],
    tags: ["TypeScript", "Redux-Saga", "Testing"],
  },
  {
    company: "A&L Software",
    role: "Software Developer & Team Lead",
    period: "Jan 2020 – Dec 2021",
    place: "Remote, part-time",
    points: ["My first lead role. Kept the team and stakeholders in sync and built and tested full-stack apps with React, Next.js and Node.js/Express."],
    tags: ["Node.js", "Express", "Leadership"],
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "LLM systems", items: ["Claude API", "Gemini API", "OpenAI API", "Tool calling", "Multi-agent orchestration", "MCP servers", "RAG", "Hybrid search", "Structured outputs", "Pydantic", "Zod", "AWS Bedrock Agents", "Bedrock Knowledge Bases"] },
  { group: "Evaluation & ops", items: ["Offline evals", "LLM-as-a-judge", "Prompt engineering", "Prompt caching", "Cost & latency optimization", "Guardrails", "Langfuse", "OpenTelemetry"] },
  { group: "AI dev tools", items: ["Claude Code", "Codex", "Cursor", "Copilot"] },
  { group: "Backend & languages", items: ["Python", "TypeScript", "FastAPI", "asyncio", "Node.js", "Express", "REST", "Pytest", "Jest"] },
  { group: "Data & ML", items: ["Pandas", "NumPy", "SciPy", "statsmodels", "scikit-learn", "Data pipelines", "Statistical validation"] },
  { group: "Cloud, data & front", items: ["AWS Lambda · ECS · EventBridge", "OCI", "Docker", "GitHub Actions", "PostgreSQL", "Supabase", "Redis", "React", "Next.js", "Electron"] },
];

export const education = [
  { title: "MicroMasters in Statistics and Data Science", org: "MITx · Massachusetts Institute of Technology", period: "2025 – now", note: "probability, inference, ML" },
  { title: "Double Bachelor’s, Computer Engineering & Business Administration", org: "Universitat Oberta de Catalunya", period: "2026 – now" },
  { title: "MicroMasters in Finance", org: "MITx · Massachusetts Institute of Technology", period: "2025 – now" },
];

export const certifications = [
  { title: "Building with the Claude API · Claude Code in Action · MCP: Advanced Topics", org: "Anthropic", year: "2026", group: "AI & LLM" },
  { title: "AWS Agentic AI Demonstrated", org: "Amazon Web Services", year: "2026", group: "AI & LLM" },
  { title: "Agentic AI Foundations Associate", org: "Oracle", year: "2026", group: "AI & LLM" },
  { title: "OCI AI Foundations Associate", org: "Oracle", year: "2026", group: "AI & LLM" },
  { title: "OCI Architect Associate", org: "Oracle", year: "2026", group: "Cloud & data" },
  { title: "AWS Serverless Demonstrated", org: "Amazon Web Services", year: "2026", group: "Cloud & data" },
  { title: "Data Engineering, Big Data & ML on GCP", org: "Google Cloud", year: "2026", group: "Cloud & data" },
  { title: "Data Engineering Professional Certificate", org: "IBM", year: "2026", group: "Cloud & data" },
  { title: "Machine Learning for Trading", org: "Google & NYIF", year: "2026", group: "Cloud & data" },
];

export type ArchiveItem = { title: string; summary: string; image: string; stack: string[]; github: string; demo?: string; year: string };

/** Full-stack work from 2020-2025, kept as an archive. */
export const archive: ArchiveItem[] = [
  { title: "E-Commerce & Admin", year: "2025", summary: "The big one. Turborepo monorepo with two micro-frontends, four microservices, GraphQL and CI/CD for all of it.", image: "ecommerce-and-admin", stack: ["Next.js", "Microservices", "GraphQL", "MongoDB", "Turborepo"], github: "https://github.com/Andres-GP/e-commerce-and-admin", demo: "https://e-commerce-and-admin-ecommerce.vercel.app/" },
  { title: "Socially", year: "2025", summary: "A small social network. Posts with images, comments, follows, notifications, login, the works.", image: "socially", stack: ["Next.js", "PostgreSQL", "Prisma", "Clerk"], github: "https://github.com/Andres-GP/Socially", demo: "https://socially-mu-ten.vercel.app/" },
  { title: "SocialApp", year: "2024", summary: "Next.js app in two languages with Firebase auth, Redux, and more tests than it probably needed.", image: "social-app", stack: ["Next.js", "Redux", "Firebase", "i18n"], github: "https://github.com/Andres-GP/SocialApp", demo: "https://social-app-puce-delta.vercel.app/es" },
  { title: "Realestate", year: "2024", summary: "Real estate listings site, built with reusable UI pieces, hooks and context, and CI.", image: "realestate", stack: ["Next.js", "TypeScript", "Radix UI"], github: "https://github.com/Andres-GP/realestate", demo: "https://real-state-seven-tau.vercel.app/" },
  { title: "Weather", year: "2024", summary: "Search any city and get the weather. Uses the OpenWeather API, has search and a detail view.", image: "weather", stack: ["Next.js", "REST API", "Vitest"], github: "https://github.com/Andres-GP/weather", demo: "https://weather-app-bay-seven-21.vercel.app/" },
  { title: "Go Eat", year: "2023", summary: "Front end for finding restaurants and ordering food. Mostly an excuse to get good at components.", image: "go-eat", stack: ["Next.js", "React", "Tailwind"], github: "https://github.com/Andres-GP/go-eat", demo: "https://go-eat-it.vercel.app/" },
  { title: "User Management System", year: "2022", summary: "Classic server-rendered CRUD app with Node, Express and MongoDB. Old but it still runs.", image: "ums", stack: ["Node.js", "Express", "MongoDB"], github: "https://github.com/Andres-GP/user-management-system", demo: "https://user-management-system-8r1h.onrender.com/" },
  { title: "Blog", year: "2022", summary: "A blog engine in Node.js, templates, a database, deployed on Render. One of my first real projects.", image: "node-blog", stack: ["Node.js", "Express", "EJS"], github: "https://github.com/Andres-GP/Blog", demo: "https://blog-3rab.onrender.com/" },
];

export const nav = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "archive", label: "Archive" },
  { id: "contact", label: "Contact" },
];
