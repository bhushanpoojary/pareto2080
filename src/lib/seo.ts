import type { Metadata } from "next";
import { site } from "@/data/site";

export function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}

interface PageMeta {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}

/** Page metadata with canonical URL and Open Graph / Twitter cards. */
export function pageMetadata({ title, description, path, noindex }: PageMeta): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      type: "website",
      locale: "en",
      images: [{ url: absoluteUrl("/og-default.png"), width: 1200, height: 630, alt: `${site.name} — ${site.tagline}` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [absoluteUrl("/og-default.png")] },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}

/** Serialises JSON-LD safely for embedding in a script tag. */
export function jsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
