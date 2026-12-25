/**
 * Commerce switches. Phase 1 has no payments, authentication or file delivery.
 * Premium files must never live in `public/`; in Phase 2 they are served by the API
 * only after server-side purchase verification (see README, "Phase 2 roadmap").
 */
export const commerce = {
  purchasesEnabled: false,
} as const;
