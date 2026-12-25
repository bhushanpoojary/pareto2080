import { getAssessmentService } from "@/server/assessment";
import { AssessmentError } from "@/server/assessment/errors";
import { errorResponse, json, rateLimit, readJson } from "@/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Scores the attempt on the server and returns the result with explanations. */
export async function POST(request: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  try {
    rateLimit(request, "submit", 60, 10 * 60_000);
    const { attemptId } = await params;
    const body = await readJson(request);
    if (typeof body !== "object" || body === null || !("answers" in body)) {
      throw new AssessmentError("invalid_request", "Request must include answers.");
    }
    return json(await getAssessmentService().submit(attemptId, (body as { answers: unknown }).answers));
  } catch (error) {
    return errorResponse(error);
  }
}
