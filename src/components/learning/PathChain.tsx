import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Technology } from "@/domain/types";
import { cn } from "@/lib/cn";

/** Horizontal (stacked on mobile) chain of technologies in learning order. */
export function PathChain({ steps, onDark, linkBase = "/learning-paths" }: { steps: readonly Technology[]; onDark?: boolean; linkBase?: string }) {
  return (
    <ol className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      {steps.map((tech, index) => (
        <li key={tech.id} className="flex items-center gap-2">
          <Link
            href={`${linkBase}/${tech.id}/`}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
              onDark
                ? "border border-white/25 bg-white/10 text-white hover:bg-white/20"
                : "border border-navy/15 bg-white text-navy shadow-sm hover:border-brand hover:text-brand-700",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold",
                onDark ? "bg-blue-300 text-navy" : "bg-brand-600 text-white",
              )}
            >
              {index + 1}
            </span>
            {tech.name}
          </Link>
          {index < steps.length - 1 && (
            <ArrowRight aria-hidden className={cn("hidden h-4 w-4 sm:block", onDark ? "text-blue-200" : "text-ink-soft")} />
          )}
        </li>
      ))}
    </ol>
  );
}
