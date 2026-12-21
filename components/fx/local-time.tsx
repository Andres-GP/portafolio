"use client";
import { useEffect, useState } from "react";
import { profile } from "@/content/site";

/** Live Bogotá clock (rendered after mount to avoid hydration mismatches). */
export function LocalTime({ className }: { className?: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: profile.timezone });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className={className} suppressHydrationWarning>
      {now ?? "--:--"} <span className="text-fg-3">COT</span>
    </span>
  );
}
