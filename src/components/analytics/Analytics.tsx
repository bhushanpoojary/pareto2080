"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { Button } from "@/components/ui/Button";
import { OPEN_COOKIE_SETTINGS_EVENT, saveConsent, useConsent, type Consent } from "@/lib/consent";

// Google Tag Manager container; it forwards visits to Google Analytics.
const GTM_ID = "GTM-WZCGQMMT";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

function removeAnalyticsCookies() {
  const labels = window.location.hostname.split(".");
  // Google Analytics sets its cookies on the broadest domain it can, so try every level.
  const domains = ["", ...labels.slice(0, -1).map((_, i) => `; domain=.${labels.slice(i).join(".")}`)];
  for (const pair of document.cookie.split(";")) {
    const name = (pair.split("=")[0] ?? "").trim();
    if (!name.startsWith("_ga")) continue;
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
  }
}

/** Loads the Google tag only after the visitor accepts, and asks them until they have chosen. */
export function Analytics() {
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);
  const banner = useRef<HTMLElement>(null);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
  }, []);

  useEffect(() => {
    if (reopened) banner.current?.focus();
  }, [reopened]);

  useEffect(() => {
    if (consent !== "declined") return;
    removeAnalyticsCookies();
    // A tag that is already running cannot be unloaded; only a fresh page stops it.
    if (window.dataLayer) window.location.reload();
  }, [consent]);

  const choose = (choice: Consent) => {
    setReopened(false);
    saveConsent(choice);
  };

  return (
    <>
      {consent === "accepted" && (
        <>
          <Script id="google-tag-init">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
          </Script>
          <Script src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
        </>
      )}

      {(consent === null || reopened) && (
        <section
          ref={banner}
          tabIndex={-1}
          aria-label="Cookie consent"
          className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-2xl rounded-2xl border border-line bg-white p-5 shadow-xl"
        >
          <p className="text-sm leading-relaxed text-ink-muted">
            May we use Google Analytics cookies to count visits and see which pages are useful? The site works the same
            if you decline.{" "}
            <Link href="/privacy/" className="font-semibold text-brand-700 underline underline-offset-2">
              Privacy
            </Link>
          </p>
          <div className="mt-4 flex gap-3">
            <Button variant="secondary" onClick={() => choose("accepted")}>
              Accept
            </Button>
            <Button variant="secondary" onClick={() => choose("declined")}>
              Decline
            </Button>
          </div>
        </section>
      )}
    </>
  );
}
