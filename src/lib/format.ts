export function formatDueDate(isoDate: string): string {
  const parts = isoDate.split("T")[0].split("-");
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    return new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(y, m, d));
  }
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${isoDate}T12:00:00`));
}

import type { ComplianceStatus } from "./types";

export function calculateComplianceStatus(dateStr?: string): ComplianceStatus {
  if (!dateStr) return "compliant";
  const now = new Date();
  const todayYear = now.getFullYear();
  const todayMonth = now.getMonth();
  const todayDay = now.getDate();

  const parts = dateStr.split("T")[0].split("-");
  if (parts.length !== 3) return "compliant";
  const targetYear = parseInt(parts[0], 10);
  const targetMonth = parseInt(parts[1], 10) - 1;
  const targetDay = parseInt(parts[2], 10);

  const todayUtc = Date.UTC(todayYear, todayMonth, todayDay);
  const targetUtc = Date.UTC(targetYear, targetMonth, targetDay);

  const diffDays = Math.round((targetUtc - todayUtc) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return "overdue";
  } else if (diffDays === 0) {
    return "due_today";
  } else if (diffDays <= 30) {
    return "expiring";
  } else {
    return "compliant";
  }
}

