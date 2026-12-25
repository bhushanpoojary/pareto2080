import { getAssessmentService } from "@/server/assessment";
import { errorResponse, json, rateLimit } from "@/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Starts a new attempt: random questions and option order, with the server-side clock. No answers are returned. */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    rateLimit(request, "start", 30, 10 * 60_000);
    const { slug } = await params;
    return json(await getAssessmentService().startAttempt(slug), 201);
  } catch (error) {
    return errorResponse(error);
  }
}
