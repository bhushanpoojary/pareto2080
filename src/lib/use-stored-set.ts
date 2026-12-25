"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const CHANGE_EVENT = "pareto2080:storage";

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function readRaw(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function parse(raw: string): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

/**
 * A set of string ids persisted in the browser's localStorage (no server, no account).
 * Renders as empty on the server and during hydration, then reflects the stored value.
 */
export function useStoredSet(key: string) {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => "",
  );
  const values = useMemo(() => new Set(parse(raw)), [raw]);

  const write = useCallback(
    (next: Set<string>) => {
      try {
        window.localStorage.setItem(key, JSON.stringify([...next]));
      } catch {
        // Storage unavailable (private mode, quota): the UI simply does not persist.
      }
      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    [key],
  );

  const toggle = useCallback(
    (id: string) => {
      const next = new Set(values);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      write(next);
    },
    [values, write],
  );

  const clear = useCallback(() => write(new Set()), [write]);

  return { values, toggle, clear };
}
