import type { Availability } from "@/domain/types";

export interface AvailabilityInfo {
  /** Short badge text. */
  label: string;
  /** Plain-language explanation for detail pages. */
  description: string;
  tone: "brand" | "neutral" | "success";
}

export const availability: Record<Availability, AvailabilityInfo> = {
  "free-release-candidate": {
    label: "Free download · release candidate",
    description:
      "The author has approved this book. It is offered as a free PDF release candidate. The notes on this page state what has and has not been tested; an independent external review has not been recorded.",
    tone: "success",
  },
  "approved-pending-checks": {
    label: "Author-approved · final checks pending",
    description:
      "The author has approved this book for publication. It has not been publicly released yet: final companion-file checks are still pending.",
    tone: "brand",
  },
  "coming-soon": {
    label: "Coming soon",
    description: "This book is in preparation and will be announced when it is ready.",
    tone: "neutral",
  },
  planned: {
    label: "Planned",
    description: "This book is planned. Its scope and release date have not been finalised.",
    tone: "neutral",
  },
  available: {
    label: "Available",
    description: "This book is available now as a free PDF download. The final companion-lab checks have passed; an independent external review has not been recorded.",
    tone: "success",
  },
};
