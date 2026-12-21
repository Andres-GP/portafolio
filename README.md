# Andrés García — AI Engineer portfolio

[![CI](https://github.com/Andres-GP/portafolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Andres-GP/portafolio/actions/workflows/ci.yml)
[![Deploy](https://github.com/Andres-GP/portafolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/Andres-GP/portafolio/actions/workflows/deploy.yml)

**Live:** https://portafolio-coral-eta.vercel.app

A monochrome, WebGL-driven portfolio for AI engineering work. Built with Next.js 16, React 19, three.js, framer-motion and Lenis.

## Highlights

- **Hero, "latent core":** a faceted glass crystal (physical transmission with dispersion) refracts a simplex-noise point sphere, with orbiting token lanes and a rolling particle field. The only colour on the site comes from light dispersing through the glass.
- **Selected work, one particle system with three forms:** scroll morphs 16k GPU particles between an **agent graph** (request pulses travel along the edges), an **embedding manifold** (clusters and a query beam into top‑k) and an **eval board** (wireframe score bars with a pass threshold). Each form holds while its project is read. Labels are projected from 3D into crisp HTML.
- **Motion language from AlphacaHub:** heavy‑settle easing, blur‑to‑sharp word reveals, scramble eyebrows, count‑up figures, cursor spotlight, 3D tilt, magnetic buttons, comet wires, sheen sweeps.
- **Black ↔ white:** the theme toggle flips the palette with a circular View Transition. The archive is an inverted zone that opens with a scroll‑linked clip‑path.
- **Archive:** the 2020–2025 full‑stack projects are kept as a secondary chapter. It is a draggable rail; hovering a screenshot spreads colour out from the cursor, drifts the image with it, sweeps a shine and reveals an "Open live" button.
- **Voice:** the copy is first person and deliberately loose (a few slips are on purpose). Accent words use a handwritten face (Caveat) with a marker underline instead of an italic serif.

## Performance & quality

- three.js is **dynamically imported after first paint**, so it is never in the critical bundle. The hero loads on idle and the work scene loads near the viewport.
- The shared stage (`lib/three/stage.ts`) caps DPR and FPS. It pauses when off‑screen or when the tab is hidden, and adapts quality (resolution first, then bloom) on slow GPUs. It honours `prefers-reduced-motion` by rendering one frame and frees all GPU memory on unmount.
- **Background calibration:** the final pass maps the composer's cleared background to the exact page colour. The canvas edges are invisible in both themes.
- The intro runs in CSS only (`@property` counter), uses no JS on the critical path, and is skipped on repeat visits.
- Previews are WebP at 640w and 1200w, generated from `assets/previews` with `npm run images`. That cut them from 11 MB to 308 KB. The same script crops the portrait (`assets/avatar.png`) into `public/me-240.webp` and `me-480.webp`.
- The handwritten font is self‑hosted as a 17 KB subset (`app/fonts`, rebuilt with `scripts/subset-font.sh`) instead of the 74 KB Google file, which kept LCP where it was.
- SEO: metadata, generated OG image, sitemap, robots and a JSON‑LD `Person`. Security headers are set in `next.config.mjs`.
- Accessibility: skip link, semantic landmarks, keyboard‑reachable controls, `aria-expanded`/`aria-current`, a no‑JS fallback and reduced‑motion support.

## Publishing a project

All copy lives in [`content/site.ts`](content/site.ts). Each of the three slots in `projects` starts as `status: "soon"`, which shows the domain plus what the case study will cover.

To publish one:

1. Fill `title`, `tagline`, `problem`, `approach`, `architecture`, `evaluation`, `metrics`, `lessons`, `stack` and `links`.
2. Set `status: "live"`.

The Work panel then shows the metrics and a **Read the case study** button. A static page is generated at `/work/<slug>` and added to the sitemap.

## Scripts

```bash
npm run dev        # local dev
npm run build      # production build (type-checked)
npm test           # vitest: content integrity, contact API, case-study template, motion math
npm run typecheck
npm run images     # regenerate WebP previews
```

The contact form needs `RESEND_API_KEY`, `EMAIL_TO` and `EMAIL_FROM`. These are already configured in Vercel.

## CI/CD

- **CI** runs on every push and PR to `master`: type check, tests and a production build.
- **Deploy** runs after CI passes on `master`: `vercel pull`, `vercel build --prod` and `vercel deploy --prebuilt --prod`, followed by a Discord notification.
- **Lighthouse** audits production weekly.
- **Dependabot** updates npm packages and Actions weekly.
