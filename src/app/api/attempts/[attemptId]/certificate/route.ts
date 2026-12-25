import { getAssessmentService } from "@/server/assessment";
import { errorResponse, json, rateLimit, readJson } from "@/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Issues the free certificate if (and only if) the server-side result is a pass within the time limit. */
export async function POST(request: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  try {
    rateLimit(request, "certificate", 20, 10 * 60_000);
    const { attemptId } = await params;
    const body = (await readJson(request)) as { learnerName?: unknown };
    return json(await getAssessmentService().issueCertificate(attemptId, body.learnerName), 201);
  } catch (error) {
    return errorResponse(error);
  }
}
