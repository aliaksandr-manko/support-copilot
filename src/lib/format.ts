export function ticketLabel(number: number): string {
  return `VL-${number}`;
}

export function formatStamp(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatAge(from: Date, now = new Date()): string {
  const minutes = Math.max(0, Math.round((now.getTime() - from.getTime()) / 60000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

export function formatDurationHours(hours: number | null): string {
  if (hours === null) return "—";
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  return `${hours.toFixed(1)}h`;
}

export function formatPercent(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}

export function channelLabel(channel: string): string {
  if (channel === "email") return "Email";
  if (channel === "portal") return "Portal";
  if (channel === "phone") return "Phone";
  return channel;
}

export function statusLabel(status: string): string {
  if (status === "open") return "Open";
  if (status === "pending") return "Pending";
  if (status === "escalated") return "Escalated";
  if (status === "resolved") return "Resolved";
  return status;
}

export function providerLabel(provider: string): string {
  if (provider === "mock") return "Offline draft";
  if (provider === "remote") return "Model draft";
  if (provider === "agent") return "Written on the desk";
  return "Draft";
}

export function priorityLabel(priority: string): string {
  if (!priority) return "—";
  return priority.charAt(0).toUpperCase() + priority.slice(1);
}
