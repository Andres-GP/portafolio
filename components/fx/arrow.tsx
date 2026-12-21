import { cn } from "@/lib/utils";

export function Arrow({ className }: { className?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className={cn("arrow", className)}>
      <path d="M1 6h9.5M6.5 2 10.5 6l-4 4" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
