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
  headline: "I build AI systems that hold up in production.",
  intro:
    "LLM-powered systems end to end: multi-agent pipelines, tool calling, MCP, RAG and schema-validated outputs, on Python/FastAPI services with CI/CD. I treat AI like any system that needs evidence: define the metric, test out of sample, track cost, latency and failure modes.",
  location: "Bogotá, Colombia",
  timezone: "America/Bogota",
  tzLabel: "UTC−5 · full US overlap",
  languages: "English C1 · Spanish native",
  availability: "Open to remote full-time & contract roles",
  email: "andresgarciapedreros@gmail.com",
  phone: "+57 305 879 7720",
  cv: "/Andres_Garcia_CV_AI_Engineer.pdf",
  url: "https://portafolio-coral-eta.vercel.app",
  socials: [
    { label: "GitHub", href: "https://github.com/Andres-GP" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/andres-felipe-garcia-pedreros/" },
  ],
  stats: [
    { value: 6, suffix: "+", label: "Years shipping software" },
    { value: 3, suffix: "", label: "LLM providers in production" },
    { value: 50, suffix: "+", label: "Instruments in weekly data pipeline" },
    { value: 8, suffix: "", label: "Cloud & AI certifications" },
  ],
} as const;

export type ProjectStatus = "live" | "soon";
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
  /** 3D form the shared particle system takes while this project is in view. */
  form: "graph" | "manifold" | "lattice";
};

export const projects: Project[] = [
  {
    slug: "project-01",
    index: "01",
    domain: "Agents & orchestration",
    title: "Case study in preparation",
    tagline: "Multi-step agents with tool calling, retries and machine-checkable outputs.",
    status: "soon",
    stack: ["Python", "FastAPI", "Claude API", "MCP", "Pydantic"],
    form: "graph",
  },
  {
    slug: "project-02",
    index: "02",
    domain: "Retrieval & knowledge",
    title: "Case study in preparation",
    tagline: "Retrieval over real data: chunking, embeddings, hybrid search and grounded answers.",
    status: "soon",
    stack: ["RAG", "Embeddings", "PostgreSQL", "Hybrid search", "AWS"],
    form: "manifold",
  },
  {
    slug: "project-03",
    index: "03",
    domain: "Evaluation & reliability",
    title: "Case study in preparation",
    tagline: "Offline evals, LLM-as-a-judge and cost/latency tracking that gate every release.",
    status: "soon",
    stack: ["Evals", "LLM-as-a-judge", "GitHub Actions", "Prompt caching"],
    form: "lattice",
  },
];

/** What every case study documents. Shown on slots that are still in preparation. */
export const caseStudyOutline = ["Problem & constraints", "Architecture", "Eval harness & metrics", "Results, cost & latency", "Failure modes & lessons"];

export const method = [
  { k: "01", title: "Define the metric", body: "Agree on what “good” means before writing a prompt: task success, groundedness, cost per run, p95 latency." },
  { k: "02", title: "Constrain the output", body: "Schema-validated structured outputs instead of free-form text, so every agent step is machine-checkable." },
  { k: "03", title: "Evaluate out of sample", body: "Offline eval sets, LLM-as-a-judge where it holds up, and held-out data — the same discipline as quant research." },
  { k: "04", title: "Ship & monitor", body: "FastAPI services with CI/CD, retries and failure handling; track drift, spend and failure modes in production." },
];

export type Job = { company: string; role: string; period: string; place: string; points: string[]; tags: string[] };

export const experience: Job[] = [
  {
    company: "Alphaca Capital",
    role: "Founder & AI Engineer — Quant Research and LLM Systems",
    period: "Jul 2025 — Present",
    place: "Remote",
    points: [
      "Built AlphacaHub, an AI research platform (Electron + React, Python/FastAPI) where a multi-agent LLM pipeline — 5 strategy families × 4 agent roles: ideation, research, critique, screening — generates and filters trading hypotheses.",
      "Agents return schema-validated structured outputs (YAML rules) instead of free-form code, evaluated automatically against a backtesting engine: every output is machine-checkable, reproducible and measurable.",
      "Provider-configurable LLM orchestration (Gemini, OpenAI/Codex, Claude) on GitHub Actions with retries and failure handling for reliable multi-step runs.",
      "Data layer that ingests, validates and refreshes data for 50+ instruments weekly; full production stack on FastAPI + Supabase, web app with auth and VPS-hosted execution, all with CI/CD.",
    ],
    tags: ["Multi-agent", "Structured outputs", "FastAPI", "Supabase", "GitHub Actions"],
  },
  {
    company: "Freelance",
    role: "Senior Full-Stack & AI Engineer",
    period: "Jun 2025 — Present",
    place: "Remote",
    points: [
      "LLM integrations and agent workflows with the Claude, Gemini and OpenAI APIs: tool calling, structured outputs, MCP servers and RAG over client data.",
      "Python/FastAPI and Node.js backends with React/Next.js frontends, deployed on AWS and OCI with GitHub Actions CI/CD.",
      "Own projects end to end — scoping, technical decisions, client communication and delivery to production.",
      "AI-assisted development daily (Claude Code, Codex, Cursor) with a structured loop: context, plan, scoped execution, verification, review.",
    ],
    tags: ["Claude API", "MCP", "RAG", "AWS", "OCI"],
  },
  {
    company: "Globant",
    role: "Web UI Developer Ssr Adv — Senior on select accounts",
    period: "Oct 2023 — Feb 2025",
    place: "Remote",
    points: [
      "Delivered production applications for enterprise clients as Senior Frontend Developer on select accounts (React, Next.js, AWS, Azure).",
      "Technical point of contact with clients, translating business needs into technical solutions.",
      "Mentored teammates and led technical improvement work across multi-cloud, micro-frontend and microservice architectures.",
    ],
    tags: ["React", "Next.js", "AWS", "Azure", "Micro-frontends"],
  },
  {
    company: "Kovah",
    role: "Software Engineer",
    period: "Dec 2021 — Oct 2023",
    place: "Remote",
    points: [
      "Built, tested and optimized features for large-scale production web apps (React, Redux, Redux-Saga, TypeScript) with complex async data flows.",
      "Interviewed engineering candidates; worked with design and product to turn requirements into shippable features.",
    ],
    tags: ["TypeScript", "Redux-Saga", "Testing"],
  },
  {
    company: "A&L Software",
    role: "Software Developer & Team Lead",
    period: "Jan 2020 — Dec 2021",
    place: "Remote · Part-time",
    points: ["Led coordination between the team and stakeholders; built and tested full-stack applications with React, Next.js and Node.js/Express."],
    tags: ["Node.js", "Express", "Leadership"],
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "LLM systems", items: ["Claude API", "Gemini API", "OpenAI API", "Tool calling", "Multi-agent orchestration", "MCP servers", "RAG", "Hybrid search", "Structured outputs", "Pydantic"] },
  { group: "Evaluation & ops", items: ["Offline evals", "LLM-as-a-judge", "Prompt engineering", "Prompt caching", "Cost & latency optimization", "Guardrails"] },
  { group: "AI dev tools", items: ["Claude Code", "Codex", "Cursor", "Copilot", "AWS Bedrock Agents", "Bedrock Knowledge Bases"] },
  { group: "Backend & languages", items: ["Python", "TypeScript", "FastAPI", "asyncio", "Node.js", "Express", "REST", "Pytest", "Jest"] },
  { group: "Data & ML", items: ["Pandas", "NumPy", "SciPy", "statsmodels", "scikit-learn", "Data pipelines", "Statistical validation"] },
  { group: "Cloud, data & front", items: ["AWS Lambda · ECS · EventBridge", "OCI", "Docker", "GitHub Actions", "PostgreSQL", "Supabase", "Redis", "React", "Next.js", "Electron"] },
];

export const education = [
  { title: "MicroMasters — Statistics and Data Science", org: "MITx · Massachusetts Institute of Technology", period: "2025 — Present", note: "Probability, inference, machine learning" },
  { title: "Double Bachelor’s — Computer Engineering & Business Administration", org: "Universitat Oberta de Catalunya", period: "2026 — Present" },
  { title: "MicroMasters — Finance", org: "MITx · Massachusetts Institute of Technology", period: "2025 — Present" },
];

export const certifications = [
  { title: "Building with the Claude API · Claude Code in Action · MCP: Advanced Topics", org: "Anthropic", year: "2026", group: "AI & LLM" },
  { title: "AWS Agentic AI Demonstrated", org: "Amazon Web Services", year: "2026", group: "AI & LLM" },
  { title: "Agentic AI Foundations Associate", org: "Oracle", year: "2026", group: "AI & LLM" },
  { title: "OCI AI Foundations Associate", org: "Oracle", year: "2026", group: "AI & LLM" },
  { title: "OCI Architect Associate", org: "Oracle", year: "2026", group: "Cloud & data" },
  { title: "AWS Serverless Demonstrated", org: "Amazon Web Services", year: "2026", group: "Cloud & data" },
  { title: "Data Engineering, Big Data & ML on GCP", org: "Google Cloud", year: "2026", group: "Cloud & data" },
  { title: "Machine Learning for Trading", org: "Google & NYIF", year: "2026", group: "Cloud & data" },
];

export type ArchiveItem = { title: string; summary: string; image: string; stack: string[]; github: string; demo?: string; year: string };

/** Full-stack work from 2020–2025, kept as an archive: evidence of production engineering depth. */
export const archive: ArchiveItem[] = [
  { title: "E-Commerce & Admin", year: "2025", summary: "Turborepo monorepo: two micro-frontends and four microservices, GraphQL, full CI/CD.", image: "ecommerce-and-admin", stack: ["Next.js", "Microservices", "GraphQL", "MongoDB", "Turborepo"], github: "https://github.com/Andres-GP/e-commerce-and-admin", demo: "https://e-commerce-and-admin-ecommerce.vercel.app/" },
  { title: "Socially", year: "2025", summary: "Full-stack social network: posts with images, comments, follows, notifications, auth.", image: "socially", stack: ["Next.js", "PostgreSQL", "Prisma", "Clerk"], github: "https://github.com/Andres-GP/Socially", demo: "https://socially-mu-ten.vercel.app/" },
  { title: "SocialApp", year: "2024", summary: "i18n Next.js app with Firebase auth, Redux state and unit + component test suites.", image: "social-app", stack: ["Next.js", "Redux", "Firebase", "i18n"], github: "https://github.com/Andres-GP/SocialApp", demo: "https://social-app-puce-delta.vercel.app/es" },
  { title: "Realestate", year: "2024", summary: "Real-estate site with composable UI, hooks/context architecture and CI.", image: "realestate", stack: ["Next.js", "TypeScript", "Radix UI"], github: "https://github.com/Andres-GP/realestate", demo: "https://real-state-seven-tau.vercel.app/" },
  { title: "Weather", year: "2024", summary: "Global weather explorer on the OpenWeather API with search and detail views.", image: "weather", stack: ["Next.js", "REST API", "Vitest"], github: "https://github.com/Andres-GP/weather", demo: "https://weather-app-bay-seven-21.vercel.app/" },
  { title: "Go Eat", year: "2023", summary: "Restaurant discovery and ordering front end with a component-driven design.", image: "go-eat", stack: ["Next.js", "React", "Tailwind"], github: "https://github.com/Andres-GP/go-eat", demo: "https://go-eat-it.vercel.app/" },
  { title: "User Management System", year: "2022", summary: "Server-rendered CRUD system with Node.js, Express and MongoDB.", image: "ums", stack: ["Node.js", "Express", "MongoDB"], github: "https://github.com/Andres-GP/user-management-system", demo: "https://user-management-system-8r1h.onrender.com/" },
  { title: "Blog", year: "2022", summary: "Node.js blog engine with templating, persistence and deployment on Render.", image: "node-blog", stack: ["Node.js", "Express", "EJS"], github: "https://github.com/Andres-GP/Blog", demo: "https://blog-3rab.onrender.com/" },
];

export const nav = [
  { id: "work", label: "Work" },
  { id: "method", label: "Method" },
  { id: "experience", label: "Experience" },
  { id: "archive", label: "Archive" },
  { id: "contact", label: "Contact" },
];
