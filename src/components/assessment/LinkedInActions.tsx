import { Linkedin, PlusCircle } from "lucide-react";
import { linkedInAddToProfileUrl, linkedInShareUrl } from "@/lib/linkedin";
import { buttonClasses } from "@/components/ui/Button";

interface LinkedInActionsProps {
  /** Absolute public URL of the certificate verification page. */
  verifyUrl: string;
  certificateId: string;
  subjectTitle: string;
  completedAt: string;
  className?: string;
}

/** "Share on LinkedIn" and "Add to LinkedIn profile" links. Both open LinkedIn in a new tab. */
export function LinkedInActions({ verifyUrl, certificateId, subjectTitle, completedAt, className }: LinkedInActionsProps) {
  const profileUrl = linkedInAddToProfileUrl({
    name: `Certificate of Achievement: ${subjectTitle}`,
    organisation: "Pareto2080",
    completedAt,
    certificateUrl: verifyUrl,
    certificateId,
  });
  return (
    <div className={className}>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <a
          href={linkedInShareUrl(verifyUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses("secondary", "lg", "border-[#0A66C2] text-[#0A66C2] hover:bg-[#0A66C2]/5")}
        >
          <Linkedin aria-hidden className="h-5 w-5" />
          Share on LinkedIn
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses("secondary", "lg")}>
          <PlusCircle aria-hidden className="h-5 w-5" />
          Add to LinkedIn profile
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
