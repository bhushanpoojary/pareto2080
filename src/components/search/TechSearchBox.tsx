"use client";

import { useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import type { Technology } from "@/domain/types";
import { searchDocuments } from "@/domain/search/engine";
import { cn } from "@/lib/cn";

interface TechSearchBoxProps {
  technologies: readonly Technology[];
  initialQuery?: string;
  onDark?: boolean;
  size?: "md" | "lg";
}

/** Accessible combobox (ARIA 1.2 list autocomplete). Submitting opens the search results page. */
export function TechSearchBox({ technologies, initialQuery = "", onDark, size = "lg" }: TechSearchBoxProps) {
  const router = useRouter();
  const uid = useId();
  const listId = `${uid}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const docs = useMemo(
    () => technologies.map((t) => ({ id: t.id, title: t.name, keywords: [...(t.aliases ?? [])], tech: t })),
    [technologies],
  );
  const suggestions = useMemo(
    () => (query.trim() ? searchDocuments(docs, query, 5).map((h) => h.document.tech) : technologies.slice(0, 5)),
    [docs, query, technologies],
  );
  const showList = open && suggestions.length > 0;

  const go = (term: string) => {
    const value = term.trim();
    if (!value) return;
    setOpen(false);
    router.push(`/search/?q=${encodeURIComponent(value)}`);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
    } else if (event.key === "Enter" && showList && active >= 0) {
      event.preventDefault();
      const choice = suggestions[active];
      if (choice) {
        setQuery(choice.name);
        go(choice.name);
      }
    }
  };

  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(event) => {
        event.preventDefault();
        go(query);
      }}
    >
      <label htmlFor={`${uid}-input`} className="sr-only">
        Search for a technology
      </label>
      <div
        className={cn(
          "flex items-center gap-2 rounded-xl bg-white p-1.5 shadow-card ring-1 focus-within:ring-2 focus-within:ring-brand",
          onDark ? "ring-white/20" : "ring-navy/15",
        )}
      >
        <Search aria-hidden className="ml-3 h-5 w-5 shrink-0 text-ink-soft" />
        <input
          ref={inputRef}
          id={`${uid}-input`}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? `${uid}-opt-${active}` : undefined}
          autoComplete="off"
          placeholder="Search a technology, e.g. OpenShift"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className={cn(
            "min-w-0 flex-1 bg-transparent text-ink placeholder:text-slate-500 focus:outline-none focus-visible:outline-none",
            size === "lg" ? "py-3 text-base" : "py-2 text-sm",
          )}
        />
        <button
          type="submit"
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-brand-600 font-semibold text-white hover:bg-brand-700",
            size === "lg" ? "px-5 py-3 text-base" : "px-4 py-2 text-sm",
          )}
        >
          Search
        </button>
      </div>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Suggested technologies"
          className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-line bg-white text-left shadow-lift"
        >
          {suggestions.map((tech, index) => (
            <li
              key={tech.id}
              id={`${uid}-opt-${index}`}
              role="option"
              aria-selected={index === active}
              // mousedown (not click) so the input's blur handler does not close the list first
              onMouseDown={(event) => {
                event.preventDefault();
                setQuery(tech.name);
                go(tech.name);
              }}
              onMouseEnter={() => setActive(index)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-3 px-4 py-3",
                index === active ? "bg-brand-50" : "bg-white",
              )}
            >
              <span>
                <span className="block font-semibold text-navy">{tech.name}</span>
                <span className="line-clamp-1 block text-sm text-ink-muted">{tech.summary}</span>
              </span>
              <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-brand-700" />
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
