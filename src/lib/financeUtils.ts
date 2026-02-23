// src/lib/utils/finance.ts
// ─── Shared Finance Utilities ─────────────────────────────────────────────────

export function formatPKR(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function formatMonth(month: string): string {
  const [year, monthNum] = month.split("-");
  const date = new Date(parseInt(year), parseInt(monthNum) - 1);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function calculateSellingPrice(
  costPrice: number,
  markupType: "percentage" | "fixed",
  markupValue: number,
  advancePayment = 0
): number {
  const base = costPrice - advancePayment;
  return markupType === "percentage"
    ? Math.round(base * (1 + markupValue / 100))
    : base + markupValue;
}

export function calculateMonthlyInstallment(remainingAmount: number, months: number): number {
  return months > 0 ? Math.round(remainingAmount / months) : 0;
}

export function today(): string {
  return new Date().toISOString().split("T")[0];
}