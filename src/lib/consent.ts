"use client";

import { useSyncExternalStore } from "react";

export type Consent = "accepted" | "declined";

export const OPEN_COOKIE_SETTINGS_EVENT = "pareto2080:cookie-settings";

const KEY = "pareto2080:analytics-consent";
const CHANGE_EVENT = "pareto2080:consent";

// Holds the choice for this page view when localStorage is unavailable (private mode).
let unsaved: Consent | null = null;

function read(): Consent | null {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === "accepted" || value === "declined" ? value : unsaved;
  } catch {
    return unsaved;
  }
}

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

export function saveConsent(consent: Consent) {
  unsaved = consent;
  try {
    window.localStorage.setItem(KEY, consent);
  } catch {
    // The choice then lasts until the next full page load.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** `undefined` on the server and during hydration, `null` while the visitor has not chosen. */
export function useConsent(): Consent | null | undefined {
  return useSyncExternalStore<Consent | null | undefined>(subscribe, read, () => undefined);
}
