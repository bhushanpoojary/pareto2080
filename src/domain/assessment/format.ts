/** e.g. "25 December 2026". UTC so the date never depends on the server's or reader's time zone. */
export function formatCertificateDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
