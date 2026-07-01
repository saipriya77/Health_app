import type { Status } from "@/lib/patients";

const map: Record<Status, string> = {
  Stable: "bg-stable-soft text-stable ring-stable/30",
  Borderline: "bg-warn-soft text-warn ring-warn/30",
  "At Risk": "bg-risk-soft text-risk ring-risk/30",
  Unstable: "bg-risk-soft text-risk ring-risk/40",
};

const dot: Record<Status, string> = {
  Stable: "bg-stable",
  Borderline: "bg-warn",
  "At Risk": "bg-risk",
  Unstable: "bg-risk",
};

export function StatusPill({ status, className = "" }: { status: Status; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${map[status]} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot[status]} animate-mira-pulse`} />
      {status}
    </span>
  );
}
