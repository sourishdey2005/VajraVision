import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Severity = "low" | "medium" | "high" | string;

export function StatusBadge({ severity }: { severity: Severity }) {
  const severityLower = severity?.toLowerCase() ?? '';

  return (
    <Badge
      variant="outline"
      className={cn("capitalize font-semibold", {
        "bg-success/10 text-success border-success/20": severityLower === "low",
        "bg-warning/10 text-warning border-warning/20": severityLower === "medium",
        "bg-danger/10 text-danger border-danger/20": severityLower === "high",
      })}
    >
      {severity}
    </Badge>
  );
}
