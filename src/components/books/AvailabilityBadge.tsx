import { CheckCircle2, Clock } from "lucide-react";
import type { Availability } from "@/domain/types";
import { availability } from "@/lib/availability";
import { Badge } from "@/components/ui/Badge";

export function AvailabilityBadge({ status }: { status: Availability }) {
  const info = availability[status];
  const Icon = status === "available" ? CheckCircle2 : Clock;
  return (
    <Badge tone={info.tone}>
      <Icon aria-hidden className="h-3.5 w-3.5" />
      {info.label}
    </Badge>
  );
}
