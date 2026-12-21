import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { ReactNode } from "react";
import "./globals.css";
import { profile } from "@/content/site";
import { Chrome } from "@/components/chrome/chrome";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["italic"], variable: "--font-serif", display: "swap" });

const description =
  "AI Engineer with 6+ years of software engineering. I build LLM systems end to end — multi-agent pipelines, tool calling, MCP, RAG and schema-validated outputs on Python/FastAPI, AWS and OCI — measured like any system that needs evidence.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title: { default: `${profile.short} — AI Engineer`, template: `%s — ${profile.short}` },
  description,
  applicationName: profile.short,
  authors: [{ name: profile.name, url: profile.url }],
  keywords: ["AI Engineer", "LLM", "Agents", "RAG", "MCP", "FastAPI", "Python", "Claude API", "Full-Stack Engineer", "Bogotá", "Remote"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: profile.url, title: `${profile.short} — AI Engineer`, description, siteName: profile.short, locale: "en_US" },
  twitter: { card: "summary_large_image", title: `${profile.short} — AI Engineer`, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    { media: "(prefers-color-scheme: light)", color: "#f4f4f2" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Runs before paint: restores the theme and skips the intro on repeat visits (no flash, no layout shift).
const boot = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('theme');d.dataset.theme=t==='light'||t==='dark'?t:'dark';if(sessionStorage.getItem('intro')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='off'}else{sessionStorage.setItem('intro','1')}}catch(e){document.documentElement.dataset.theme='dark'}})();`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "AI Engineer",
  url: profile.url,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Bogotá", addressCountry: "CO" },
  sameAs: profile.socials.map((s) => s.href),
  knowsAbout: ["Large Language Models", "AI Agents", "Retrieval-Augmented Generation", "Model Context Protocol", "LLM Evaluation", "FastAPI", "Python", "TypeScript"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable} ${serif.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <noscript>
          <style>{`[data-reveal],.split-w,.mask>span{opacity:1!important;transform:none!important;filter:none!important}.intro{display:none}`}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-bg">
          Skip to content
        </a>
        <div className="intro" aria-hidden>
          <div className="intro-name">
            <span>Andrés García</span>
          </div>
          <div className="intro-count" />
          <div className="intro-bar" />
        </div>
        <Chrome />
        {children}
        <div className="grain" aria-hidden />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
