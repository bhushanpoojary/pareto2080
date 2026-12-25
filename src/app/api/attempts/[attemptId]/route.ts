import { getAssessmentService } from "@/server/assessment";
import { errorResponse, json, rateLimit } from "@/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Resume an in-progress attempt, or fetch the stored result of a submitted one. */
export async function GET(request: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  try {
    rateLimit(request, "attempt-get", 120, 10 * 60_000);
    const { attemptId } = await params;
    return json(await getAssessmentService().getAttempt(attemptId));
  } catch (error) {
    return errorResponse(error);
  }
}
