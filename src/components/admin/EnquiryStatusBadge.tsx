// Status badge for an enquiry: New (live dot), In progress, Closed. The word carries the meaning.
import { Badge } from "@/components/admin/ui";
import { statusLabel, type EnquiryStatus } from "@/lib/enquiries/schema";

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  const tone = status === "new" ? "live" : status === "in_progress" ? "attention" : "muted";
  return <Badge tone={tone}>{statusLabel(status)}</Badge>;
}
