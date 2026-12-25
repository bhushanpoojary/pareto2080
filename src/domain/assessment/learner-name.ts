export type NameResult = { ok: true; name: string } | { ok: false; error: string };

// Latin letters (including accents), spaces, hyphens, apostrophes and full stops. The certificate PDF
// uses standard PDF fonts, which can only encode Latin text.
const ALLOWED = /^[A-Za-zÀ-ÖØ-öø-ÿ'’.\- ]+$/;

export function normalizeLearnerName(raw: unknown): NameResult {
  if (typeof raw !== "string") return { ok: false, error: "Enter the name to print on the certificate." };
  const name = raw.normalize("NFC").replace(/\s+/g, " ").trim();
  const letters = name.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, "");

  if (letters.length < 2) return { ok: false, error: "Enter your full name (at least two letters)." };
  if (name.length > 80) return { ok: false, error: "Names can be up to 80 characters." };
  if (!ALLOWED.test(name)) {
    return {
      ok: false,
      error: "Use letters of the Latin alphabet (accents are fine), spaces, hyphens, apostrophes and full stops only.",
    };
  }
  return { ok: true, name };
}
