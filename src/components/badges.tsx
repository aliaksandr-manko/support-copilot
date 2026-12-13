import { priorityLabel, statusLabel } from "@/lib/format";

const statusClass: Record<string, string> = {
  open: "bg-teal-soft text-teal",
  pending: "bg-amber-50 text-amber-800",
  escalated: "bg-rose-50 text-rose-800",
  resolved: "bg-slate-100 text-slate-600",
};

const priorityClass: Record<string, string> = {
  urgent: "bg-rose-50 text-rose-800",
  high: "bg-orange-50 text-orange-800",
  medium: "bg-amber-50 text-amber-800",
  low: "bg-emerald-50 text-emerald-800",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${statusClass[status] ?? "bg-slate-100"}`}>
      {statusLabel(status)}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority?: string | null }) {
  if (!priority) return <span className="text-muted">—</span>;
  return (
    <span className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${priorityClass[priority] ?? "bg-slate-100"}`}>
      {priorityLabel(priority)}
    </span>
  );
}

export function SentimentText({ sentiment }: { sentiment: string }) {
  return <span className="capitalize text-ink">{sentiment}</span>;
}
