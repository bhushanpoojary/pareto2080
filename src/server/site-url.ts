import "server-only";
import { site } from "@/data/site";

/** Public origin (no trailing slash) used for certificate QR codes and share links. */
export function siteOrigin(): string {
  return (process.env.SITE_URL || site.url).replace(/\/+$/, "");
}
