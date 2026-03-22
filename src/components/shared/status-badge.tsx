import { Badge } from "@/components/ui/badge";
import { sentenceCase, toneForStatus } from "@/lib/utils";

export function StatusBadge({ value }: { value: string }) {
  return <Badge tone={toneForStatus(value)}>{sentenceCase(value)}</Badge>;
}
