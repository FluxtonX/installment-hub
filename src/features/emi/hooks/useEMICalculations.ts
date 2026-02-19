import { getSettings, calculateSellingPrice, calculateMonthlyInstallment } from "@/lib/localStorage";

export function useEMICalculations(
  costPrice: string,
  markupType: "percentage" | "fixed",
  markupValue: string,
  advancePayment: string,
  installmentMonths: string,
  investorProfitPercent: string,
) {
  const settings = getSettings();
  const cost = Number(costPrice) || 0;
  const advance = Number(advancePayment) || 0;
  const markup = Number(markupValue) || (markupType === "percentage" ? settings.defaultMarkupPercentage : settings.defaultMarkupFixed);
  const sellingPrice = calculateSellingPrice(cost, markupType, markup, advance);
  const profitPercent = Number(investorProfitPercent) || settings.defaultInvestorProfitPercent;
  const profit = sellingPrice - (cost - advance);
  const investorShare = Math.round(profit * profitPercent / 100);
  const platformShare = profit - investorShare;
  const months = Number(installmentMonths) || 1;
  const monthlyEMI = calculateMonthlyInstallment(sellingPrice, months);

  return { cost, advance, markup, sellingPrice, profitPercent, profit, investorShare, platformShare, months, monthlyEMI, settings };
}

// Calculate overdue amount for a purchase
export function getOverdueAmount(purchase: {
  paidInstallments: number;
  monthlyInstallment: number;
  installmentReceipts?: { type: string; amount: number }[];
  date: string;
}): number {
  const totalPaidAmount = (purchase.installmentReceipts || [])
    .reduce((sum, r) => sum + r.amount, 0);
  const expectedPaid = purchase.paidInstallments * purchase.monthlyInstallment;
  return Math.max(0, expectedPaid - totalPaidAmount);
}

// Get effective next installment amount (monthly + any overdue)
export function getNextInstallmentAmount(purchase: {
  paidInstallments: number;
  monthlyInstallment: number;
  remainingAmount: number;
  installmentReceipts?: { type: string; amount: number }[];
  date: string;
}): { nextAmount: number; overdueCarried: number } {
  const totalPaidCash = (purchase.installmentReceipts || [])
    .reduce((sum, r) => sum + r.amount, 0);
  const totalExpected = purchase.paidInstallments * purchase.monthlyInstallment;
  const overdueCarried = Math.max(0, totalExpected - totalPaidCash);
  const nextAmount = purchase.monthlyInstallment + overdueCarried;
  return { nextAmount, overdueCarried };
}