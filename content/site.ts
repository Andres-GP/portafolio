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
    "Hi, I'm Andrés. These days I mostly build LLM stuff end to end, agents that call tools, MCP servers, RAG over messy data, all running on Python/FastAPI with proper CI/CD. I come from quant research so I'm a bit obsessed with measuring things: if I can't put a number on it I don't really trust it.",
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
    { value: 6, suffix: "+", label: "Years writing software" },
    { value: 3, suffix: "", label: "LLM providers I run in prod" },
    { value: 50, suffix: "+", label: "Markets my pipeline refreshes weekly" },
    { value: 8, suffix: "", label: "Certs this year (yes, eight)" },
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
    title: "Writing this one up",
    tagline: "Agents that take several steps, call tools, retry when stuff breaks and give back outputs you can check automatically.",
    status: "soon",
    stack: ["Python", "FastAPI", "Claude API", "MCP", "Pydantic"],
    form: "graph",
  },
  {
    slug: "project-02",
    index: "02",
    domain: "Retrieval & knowledge",
    title: "Writing this one up",
    tagline: "Search over real, messy data. Chunking, embeddings, hybrid search and answers that point back to the source.",
    status: "soon",
    stack: ["RAG", "Embeddings", "PostgreSQL", "Hybrid search", "AWS"],
    form: "manifold",
  },
  {
    slug: "project-03",
    index: "03",
    domain: "Evaluation & reliability",
    title: "Writing this one up",
    tagline: "Evals that run before every release, LLM-as-a-judge where it makes sense, and keeping an eye on cost and latency.",
    status: "soon",
    stack: ["Evals", "LLM-as-a-judge", "GitHub Actions", "Prompt caching"],
    form: "lattice",
  },
];

/** What every case study documents. Shown on slots that are still in preparation. */
export const caseStudyOutline = ["The problem", "How it's built", "How I tested it", "Results, cost, latency", "What broke & what I learned"];

export const method = [
  { k: "01", title: "Pick the number first", body: "Before I write a single prompt we agree on what good looks like. Did the task get done, is the answer grounded, what does a run cost, how slow is p95." },
  { k: "02", title: "Don't let it ramble", body: "Structured outputs with a schema instead of free text. That way every step an agent takes can be checked by code, not by me squinting at it." },
  { k: "03", title: "Test on data it hasn't seen", body: "Offline eval sets, held-out data and LLM-as-a-judge when it's reliable enough. Same habit I picked up backtesting trading strategies." },
  { k: "04", title: "Ship it, then watch it", body: "FastAPI services with CI/CD, retries and error handling. After launch I keep watching drift, spend and the weird ways it fails." },
];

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
  { group: "LLM systems", items: ["Claude API", "Gemini API", "OpenAI API", "Tool calling", "Multi-agent orchestration", "MCP servers", "RAG", "Hybrid search", "Structured outputs", "Pydantic"] },
  { group: "Evaluation & ops", items: ["Offline evals", "LLM-as-a-judge", "Prompt engineering", "Prompt caching", "Cost & latency optimization", "Guardrails"] },
  { group: "AI dev tools", items: ["Claude Code", "Codex", "Cursor", "Copilot", "AWS Bedrock Agents", "Bedrock Knowledge Bases"] },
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
  { id: "method", label: "Method" },
  { id: "experience", label: "Experience" },
  { id: "archive", label: "Archive" },
  { id: "contact", label: "Contact" },
];
