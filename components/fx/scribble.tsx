import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A word with a slightly wonky, hand-drawn underline (draws in when its parent gets `.in`). */
export function Scribble({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("scribble hand", className)}>
      {children}
      <svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden>
        <path pathLength={1} d="M2 8.5C30 5 58 9.5 92 6.2S160 3 198 7.4" />
      </svg>
    </span>
  );
}
