export type AssessmentErrorCode =
  | "not_found"
  | "invalid_request"
  | "not_eligible"
  | "conflict"
  | "rate_limited"
  | "unavailable";

const STATUS: Record<AssessmentErrorCode, number> = {
  not_found: 404,
  invalid_request: 400,
  not_eligible: 403,
  conflict: 409,
  rate_limited: 429,
  unavailable: 503,
};

/** An expected, user-presentable failure. Anything else is treated as an internal error. */
export class AssessmentError extends Error {
  readonly status: number;
  constructor(
    readonly code: AssessmentErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AssessmentError";
    this.status = STATUS[code];
  }
}
