import "server-only";
import { NextResponse } from "next/server";
import { AssessmentError } from "./assessment/errors";

const NO_STORE = { "Cache-Control": "no-store" } as const;

export function json(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

export function errorResponse(error: unknown): NextResponse {
  if (error instanceof AssessmentError) {
    return json({ error: { code: error.code, message: error.message } }, error.status);
  }
  console.error("[assessments] unexpected error", error);
  return json({ error: { code: "internal_error", message: "Something went wrong. Please try again." } }, 500);
}

const MAX_BODY_BYTES = 32 * 1024;

/** Reads a small JSON body; rejects oversized or malformed input. */
export async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) throw new AssessmentError("invalid_request", "Request is too large.");
  if (!text.trim()) return {};
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new AssessmentError("invalid_request", "Request body must be valid JSON.");
  }
}

type Bucket = { count: number; resetAt: number };
const buckets = ((globalThis as { __pareto2080RateLimit?: Map<string, Bucket> }).__pareto2080RateLimit ??= new Map());

/**
 * Small fixed-window limiter to blunt abuse. It is per server instance, which is enough to stop
 * casual scripts; put a CDN/WAF rule in front for anything stronger.
 */
export function rateLimit(request: Request, name: string, limit: number, windowMs: number): void {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const key = `${name}:${forwarded || "unknown"}`;
  const now = Date.now();

  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  }
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  bucket.count += 1;
  if (bucket.count > limit) throw new AssessmentError("rate_limited", "Too many requests. Please wait a few minutes and try again.");
}
