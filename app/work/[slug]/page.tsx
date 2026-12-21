import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "@/content/site";
import { CaseStudy } from "@/components/case-study";
import { Footer } from "@/components/sections/footer";

// Only published projects get a page; slots still "in preparation" 404.
export const dynamicParams = false;

const live = () => projects.filter((p) => p.status === "live");

export function generateStaticParams() {
  return live().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = live().find((x) => x.slug === slug);
  if (!p) return {};
  return { title: p.title, description: p.tagline, alternates: { canonical: `/work/${p.slug}` } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug && x.status === "live");
  if (i < 0) notFound();
  return (
    <>
      <main id="main">
        <CaseStudy project={projects[i]} next={projects[(i + 1) % projects.length]} />
      </main>
      <Footer />
    </>
  );
}
