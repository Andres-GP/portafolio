import Link from "next/link";
import { Arrow } from "@/components/fx/arrow";

export default function NotFound() {
  return (
    <main id="main" className="shell flex min-h-[100svh] flex-col justify-center py-32">
      <p className="eyebrow">404 · Out of distribution</p>
      <h1 className="display mt-6 text-[clamp(3rem,10vw,9rem)]">
        This page <span className="serif font-normal">doesn’t exist.</span>
      </h1>
      <p className="lede mt-6 max-w-[44ch]">The model hallucinated a link. Let’s get you back to grounded content.</p>
      <div className="mt-10">
        <Link href="/" className="btn btn-solid">
          Back home <Arrow />
        </Link>
      </div>
    </main>
  );
}
