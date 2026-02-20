import { type EMIPurchase } from "@/lib/localStorage";

export interface NextInstallmentResult {
  nextAmount: number;
  overdueCarried: number;
  partialPaid: number;

}

export const getNextInstallmentAmount = (p: EMIPurchase): NextInstallmentResult => {
  const receipts = p.installmentReceipts || [];
  const fullReceipts = receipts.filter(r => r.type === "full");
  const partialReceipts = receipts.filter(r => r.type === "custom");

  // Total partial payments not yet counted as full installments
  const totalPartialPaid = partialReceipts.reduce((sum, r) => sum + r.amount, 0);

  // How many full installments worth of partial payments have been made
  const partialAsFullCount = Math.floor(totalPartialPaid / p.monthlyInstallment);
  const partialRemainder = totalPartialPaid % p.monthlyInstallment;

  // Effective paid count = full receipts + partial converted to full
  const effectivePaid = fullReceipts.length + partialAsFullCount;

  // Overdue = installments that were due but not paid
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const startDate = new Date(p.date);

  let dueSoFar = 0;
  for (let i = 1; i <= p.installmentMonths; i++) {
    const dueDate = new Date(startDate.getFullYear(), startDate.getMonth() + i, startDate.getDate());
    dueDate.setHours(0, 0, 0, 0);
    if (dueDate <= today) dueSoFar = i;
    else break;
  }

  const overdueInstallments = Math.max(0, dueSoFar - effectivePaid);
  const overdueCarried = overdueInstallments * p.monthlyInstallment - partialRemainder;

  const nextAmount = p.monthlyInstallment + Math.max(0, overdueCarried);

  return {
    nextAmount: Math.max(p.monthlyInstallment, nextAmount),
    overdueCarried: Math.max(0, overdueCarried),
    partialPaid: partialRemainder,
  };
};

export interface EMIPurchaseMetrics {
  // Price breakdown
  costPrice: number;
  advancePayment: number;
  baseForMarkup: number;
  sellingPrice: number;

  // Profit
  totalExpectedProfit: number;
  investorShare: number;
  platformShare: number;
  profitPerInstallment: number;
  realizedProfit: number;
  remainingProfit: number;

  // Payment
  totalPaid: number;
  totalOutstanding: number;
  completionPercent: number;
  collectionRate: number;

  // Installments
  paidInstallments: number;
  totalInstallments: number;
  overdueInstallments: number;
  nextPaymentAmount: number;
  overdueAmount: number;
}

export const getEMIPurchaseMetrics = (
  p: EMIPurchase,
  investorProfitPercent = 50
): EMIPurchaseMetrics => {
  const baseForMarkup = p.costPrice - p.advancePayment;
  const totalExpectedProfit = p.sellingPrice - baseForMarkup;
  const investorShare = Math.round(totalExpectedProfit * (investorProfitPercent / 100));
  const platformShare = totalExpectedProfit - investorShare;

  const profitPerInstallment = p.installmentMonths > 0
    ? totalExpectedProfit / p.installmentMonths
    : 0;

  const fullPaidCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
  const realizedProfit = Math.round(profitPerInstallment * fullPaidCount);
  const remainingProfit = totalExpectedProfit - realizedProfit;

  const totalPaid = p.advancePayment + p.monthlyInstallment * p.paidInstallments;
  const totalOutstanding = p.remainingAmount;

  const completionPercent = p.installmentMonths > 0
    ? Math.round((p.paidInstallments / p.installmentMonths) * 100)
    : 0;

  const collectionRate = p.sellingPrice > 0
    ? Math.round((totalPaid / p.sellingPrice) * 100)
    : 0;

  const { nextPaymentAmount, overdueCarried } = (() => {
    const r = getNextInstallmentAmount(p);
    return { nextPaymentAmount: r.nextAmount, overdueCarried: r.overdueCarried };
  })();

  const overdueInstallments = p.monthlyInstallment > 0
    ? Math.floor(overdueCarried / p.monthlyInstallment)
    : 0;

  return {
    costPrice: p.costPrice,
    advancePayment: p.advancePayment,
    baseForMarkup,
    sellingPrice: p.sellingPrice,
    totalExpectedProfit,
    investorShare,
    platformShare,
    profitPerInstallment,
    realizedProfit,
    remainingProfit,
    totalPaid,
    totalOutstanding,
    completionPercent,
    collectionRate,
    paidInstallments: p.paidInstallments,
    totalInstallments: p.installmentMonths,
    overdueInstallments,
    nextPaymentAmount,
    overdueAmount: overdueCarried,
  };
};

// Used in EMIUserManagement for aggregate stats
export interface EMIAggregateStats {
  totalPurchases: number;
  activePurchases: number;
  overduePurchases: number;
  completedPurchases: number;
  totalOutstanding: number;
  totalCollected: number;
  totalOverdueAmount: number;
  totalExpectedProfit: number;
  totalRealizedProfit: number;
}

export const getEMIAggregateStats = (purchases: EMIPurchase[]): EMIAggregateStats => {
  const active = purchases.filter(p => p.status === "active");
  const overdue = purchases.filter(p => p.status === "overdue");
  const completed = purchases.filter(p => p.status === "completed");

  const totalOutstanding = purchases
    .filter(p => p.status !== "completed")
    .reduce((sum, p) => sum + p.remainingAmount, 0);

  const totalCollected = purchases.reduce(
    (sum, p) => sum + p.advancePayment + p.monthlyInstallment * p.paidInstallments, 0
  );

  const totalOverdueAmount = overdue.reduce((sum, p) => {
    const { overdueCarried } = getNextInstallmentAmount(p);
    return sum + overdueCarried;
  }, 0);

  const totalExpectedProfit = purchases.reduce((sum, p) => {
    const m = getEMIPurchaseMetrics(p, p.investorProfitPercent || 50);
    return sum + m.totalExpectedProfit;
  }, 0);

  const totalRealizedProfit = purchases.reduce((sum, p) => {
    const m = getEMIPurchaseMetrics(p, p.investorProfitPercent || 50);
    return sum + m.realizedProfit;
  }, 0);

  return {
    totalPurchases: purchases.length,
    activePurchases: active.length,
    overduePurchases: overdue.length,
    completedPurchases: completed.length,
    totalOutstanding,
    totalCollected,
    totalOverdueAmount,
    totalExpectedProfit,
    totalRealizedProfit,
  };
};


import { useMemo } from "react";

export const useEMICalculations = (
  costPrice: string,
  markupType: string,
  markupValue: string,
  advancePayment: string,
  installmentMonths: string,
  investorProfitPercent: string
) => {

  return useMemo(() => {
    const cost = Number(costPrice) || 0;
    const advance = Number(advancePayment) || 0;
    const months = Number(installmentMonths) || 0;
    const profitPercent = Number(investorProfitPercent) || 50;

    const baseForMarkup = cost - advance;

    let markup = 0;

    if (markupType === "percentage") {
      markup = baseForMarkup * ((Number(markupValue) || 0) / 100);
    } else {
      markup = Number(markupValue) || 0;
    }

    const sellingPrice = baseForMarkup + markup;

    const monthlyEMI =
      months > 0 ? sellingPrice / months : 0;

    const investorShare = markup * (profitPercent / 100);
    const platformShare = markup - investorShare;

    return {
      cost,
      advance,
      months,
      markup,
      sellingPrice,
      monthlyEMI,
      investorShare,
      platformShare,
      profitPercent,
      profit: markup
    };
  }, [
    costPrice,
    markupType,
    markupValue,
    advancePayment,
    installmentMonths,
    investorProfitPercent
  ]);
};