import { site } from "@/data/site";
import { getAssessmentService } from "@/server/assessment";
import { renderCertificatePdf } from "@/server/certificate/pdf";
import { errorResponse, rateLimit } from "@/server/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Downloadable Certificate of Achievement, generated from the stored certificate record. */
export async function GET(request: Request, { params }: { params: Promise<{ certificateId: string }> }) {
  try {
    rateLimit(request, "certificate-pdf", 60, 10 * 60_000);
    const { certificateId } = await params;
    const certificate = await getAssessmentService().getCertificate(certificateId);
    if (certificate.status !== "valid") {
      return new Response("This certificate is no longer valid.", { status: 410 });
    }

    const origin = (process.env.SITE_URL ?? site.url).replace(/\/$/, "");
    const pdf = await renderCertificatePdf(certificate, `${origin}/verify/${certificate.id}/`);
    return new Response(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Pareto2080-Certificate-${certificate.id}.pdf"`,
        "Cache-Control": "private, max-age=0, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
