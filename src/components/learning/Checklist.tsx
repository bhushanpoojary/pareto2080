"use client";

import { Printer, RotateCcw } from "lucide-react";
import type { Checklist as ChecklistModel } from "@/domain/types";
import { useStoredSet } from "@/lib/use-stored-set";

export function Checklist({ checklist }: { checklist: ChecklistModel }) {
  const { values, toggle, clear } = useStoredSet(`pareto2080:checklist:${checklist.id}`);
  const ids = checklist.groups.flatMap((g, gi) => g.items.map((_, ii) => `${gi}-${ii}`));
  const done = ids.filter((id) => values.has(id)).length;

  return (
    <div>
      <div className="no-print sticky top-16 z-10 -mx-5 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white/95 px-5 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-5">
        <div className="min-w-[12rem] flex-1">
          <p className="text-sm font-semibold text-navy" aria-live="polite">
            {done} of {ids.length} complete
          </p>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label="Checklist progress"
            aria-valuemin={0}
            aria-valuemax={ids.length}
            aria-valuenow={done}
          >
            <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(done / ids.length) * 100}%` }} />
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md border border-navy/20 px-3 py-2 text-sm font-semibold text-navy hover:bg-surface"
          >
            <Printer aria-hidden className="h-4 w-4" /> Print
          </button>
          <button
            type="button"
            onClick={clear}
            disabled={done === 0}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50 disabled:text-slate-500 disabled:hover:bg-transparent"
          >
            <RotateCcw aria-hidden className="h-4 w-4" /> Reset
          </button>
        </div>
      </div>

      <div className="mt-8 space-y-8">
        {checklist.groups.map((group, gi) => (
          <fieldset key={group.title} className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
            <legend className="px-2 text-base font-bold text-navy">{group.title}</legend>
            <ul className="space-y-3">
              {group.items.map((item, ii) => {
                const id = `${gi}-${ii}`;
                const inputId = `${checklist.id}-${id}`;
                return (
                  <li key={id}>
                    <label htmlFor={inputId} className="flex cursor-pointer items-start gap-3 text-ink">
                      <input
                        id={inputId}
                        type="checkbox"
                        className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-400 accent-brand-600"
                        checked={values.has(id)}
                        onChange={() => toggle(id)}
                      />
                      <span className={values.has(id) ? "text-ink-soft line-through decoration-slate-400" : undefined}>{item}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ))}
      </div>
      <p className="no-print mt-6 text-xs text-ink-soft">Progress is saved only in this browser.</p>
    </div>
  );
}
