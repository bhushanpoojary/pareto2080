const LINKEDIN = "https://www.linkedin.com";

/** Opens LinkedIn's share dialog for a public URL (the preview comes from the page's Open Graph tags). */
export function linkedInShareUrl(publicUrl: string): string {
  return `${LINKEDIN}/sharing/share-offsite/?url=${encodeURIComponent(publicUrl)}`;
}

export interface LinkedInCertification {
  name: string;
  organisation: string;
  /** ISO timestamp of completion. */
  completedAt: string;
  certificateUrl: string;
  certificateId: string;
}

/** Pre-fills LinkedIn's "Add licence or certification" form. The learner still has to confirm on LinkedIn. */
export function linkedInAddToProfileUrl(cert: LinkedInCertification): string {
  const date = new Date(cert.completedAt);
  const params = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: cert.name,
    organizationName: cert.organisation,
    issueYear: String(date.getUTCFullYear()),
    issueMonth: String(date.getUTCMonth() + 1),
    certUrl: cert.certificateUrl,
    certId: cert.certificateId,
  });
  return `${LINKEDIN}/profile/add?${params.toString()}`;
}
