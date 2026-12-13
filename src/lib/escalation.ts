export type EscalationInput = {
  number: number;
  subject: string;
  customerName: string;
  organization: string;
  product: string;
  category?: string | null;
  priority?: string | null;
  body: string;
};

function clip(text: string): string {
  const flat = text.trim().replace(/\s+/g, " ");
  if (flat.length <= 420) return flat;
  return `${flat.slice(0, 420)}…`;
}

export function escalationTemplate(input: EscalationInput): string {
  const triage = `${input.category ?? "not classified"} / ${input.priority ?? "unset"}`;
  return [
    `Escalation to L2 — VL-${input.number}`,
    "",
    `Customer: ${input.customerName} (${input.organization})`,
    `Product: ${input.product}`,
    `Subject: ${input.subject}`,
    `Triage: ${triage}`,
    "",
    "Summary",
    clip(input.body),
    "",
    "Steps already tried",
    "- Checked the knowledge-base articles linked on the ticket",
    "- Confirmed the clinic site ID with the requester (fill in)",
    "",
    "Customer impact",
    "- Who is affected (one site, or several)",
    "- Whether live monitoring is interrupted",
    "",
    "Ask for L2",
    "- What L2 should check (logs, the integration queue, firmware, a tenant setting)",
  ].join("\n");
}
