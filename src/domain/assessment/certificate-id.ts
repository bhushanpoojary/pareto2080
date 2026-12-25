const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // Crockford base32: no I, L, O, U
const ID_PATTERN = /^P2080-[A-Z0-9]{2,10}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/;

/**
 * Builds a certificate id such as P2080-LINUX-7K3M-9QX2-4HTD from 12 random bytes
 * (60 bits of entropy), so ids cannot be guessed or enumerated.
 */
export function formatCertificateId(code: string, randomBytes: Uint8Array): string {
  if (randomBytes.length < 12) throw new Error("Need at least 12 random bytes");
  const chars = Array.from(randomBytes.slice(0, 12), (byte) => ALPHABET[byte % 32]!);
  const groups = [chars.slice(0, 4), chars.slice(4, 8), chars.slice(8, 12)].map((g) => g.join(""));
  return `P2080-${code}-${groups.join("-")}`;
}

export function isValidCertificateId(value: string): boolean {
  return ID_PATTERN.test(value);
}
