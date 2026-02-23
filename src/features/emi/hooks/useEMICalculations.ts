// src/features/emi/hooks/useEMICalculations.ts

import { useMemo } from "react";
import { type EMIPurchase } from "@/lib/localStorage";

// ─── Next Installment Amount ──────────────────────────────────────────────────

export interface NextInstallmentResult {
  nextAmount: number;
  overdueCarried: number;
  partialPaid: number;
}

export const getNextInstallmentAmount = (
  p: EMIPurchase
): NextInstallmentResult => {
  const receipts = p.installmentReceipts || [];
  const fullReceipts = receipts.filter((r) => r.type === "full");
  const partialReceipts = receipts.filter((r) => r.type === "custom");

  const totalPartialPaid = partialReceipts.reduce(
    (sum, r) => sum + r.amount,
    0
  );
  const partialAsFullCount = Math.floor(
    totalPartialPaid / p.monthlyInstallment
  );
  const partialRemainder = totalPartialPaid % p.monthlyInstallment;
  const effectivePaid = fullReceipts.length + partialAsFullCount;

  // How many installments were due as of today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const startDate = new Date(p.date);

  let dueSoFar = 0;
  for (let i = 1; i <= p.installmentMonths; i++) {
    const dueDate = new Date(
      startDate.getFullYear(),
      startDate.getMonth() + i,
      startDate.getDate()
    );
    dueDate.setHours(0, 0, 0, 0);
    if (dueDate <= today) dueSoFar = i;
    else break;
  }

  const overdueInstallments = Math.max(0, dueSoFar - effectivePaid);
  const overdueCarried = Math.max(
    0,
    overdueInstallments * p.monthlyInstallment - partialRemainder
  );
  const nextAmount = p.monthlyInstallment + overdueCarried;

  return {
    nextAmount: Math.max(p.monthlyInstallment, nextAmount),
    overdueCarried: Math.max(0, overdueCarried),
    partialPaid: partialRemainder,
  };
};

// ─── Per-Purchase Metrics ─────────────────────────────────────────────────────

export interface EMIPurchaseMetrics {
  // Prices
  costPrice: number;
  advancePayment: number;
  totalPrincipal: number;       // costPrice - advancePayment (financed via pool)
  sellingPrice: number;

  // Profit
  totalExpectedProfit: number;
  investorShare: number;
  platformShare: number;
  profitPerInstallment: number;
  realizedProfit: number;
  remainingProfit: number;

  // Principal per installment
  principalPerInstallment: number;
  recoveredPrincipal: number;   // principal already returned to pool
  remainingPrincipal: number;   // principal still at risk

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
  // Core amounts
  const totalPrincipal = p.costPrice - p.advancePayment;
  const totalExpectedProfit = p.sellingPrice - totalPrincipal;
  const investorShare = Math.round(
    totalExpectedProfit * (investorProfitPercent / 100)
  );
  const platformShare = totalExpectedProfit - investorShare;

  // Per-installment split
  const profitPerInstallment =
    p.installmentMonths > 0 ? totalExpectedProfit / p.installmentMonths : 0;
  const principalPerInstallment =
    p.installmentMonths > 0 ? totalPrincipal / p.installmentMonths : 0;

  // Realized from paid receipts
  const fullPaidCount = (p.installmentReceipts || []).filter(
    (r) => r.type === "full"
  ).length;
  const realizedProfit = Math.round(profitPerInstallment * fullPaidCount);
  const remainingProfit = totalExpectedProfit - realizedProfit;

  const recoveredPrincipal = Math.round(principalPerInstallment * fullPaidCount);
  const remainingPrincipal = Math.max(0, totalPrincipal - recoveredPrincipal);

  // Cash collected
  const totalPaid =
    p.advancePayment + p.monthlyInstallment * p.paidInstallments;
  const totalOutstanding = p.remainingAmount;

  const completionPercent =
    p.installmentMonths > 0
      ? Math.round((p.paidInstallments / p.installmentMonths) * 100)
      : 0;

  const collectionRate =
    p.sellingPrice > 0
      ? Math.round((totalPaid / p.sellingPrice) * 100)
      : 0;

  const { nextAmount: nextPaymentAmount, overdueCarried } =
    getNextInstallmentAmount(p);

  const overdueInstallments =
    p.monthlyInstallment > 0
      ? Math.floor(overdueCarried / p.monthlyInstallment)
      : 0;

  return {
    costPrice: p.costPrice,
    advancePayment: p.advancePayment,
    totalPrincipal,
    sellingPrice: p.sellingPrice,
    totalExpectedProfit,
    investorShare,
    platformShare,
    profitPerInstallment,
    realizedProfit,
    remainingProfit,
    principalPerInstallment,
    recoveredPrincipal,
    remainingPrincipal,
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

// ─── Aggregate Stats ──────────────────────────────────────────────────────────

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

export const getEMIAggregateStats = (
  purchases: EMIPurchase[]
): EMIAggregateStats => {
  const overdue = purchases.filter((p) => p.status === "overdue");

  const totalOutstanding = purchases
    .filter((p) => p.status !== "completed")
    .reduce((sum, p) => sum + p.remainingAmount, 0);

  const totalCollected = purchases.reduce(
    (sum, p) =>
      sum + p.advancePayment + p.monthlyInstallment * p.paidInstallments,
    0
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
    activePurchases: purchases.filter((p) => p.status === "active").length,
    overduePurchases: overdue.length,
    completedPurchases: purchases.filter((p) => p.status === "completed").length,
    totalOutstanding,
    totalCollected,
    totalOverdueAmount,
    totalExpectedProfit,
    totalRealizedProfit,
  };
};

// ─── Form Calculations Hook ───────────────────────────────────────────────────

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

    // Principal = amount financed from pool (cost - advance)
    const totalPrincipal = cost - advance;

    let markup = 0;
    if (markupType === "percentage") {
      markup = totalPrincipal * ((Number(markupValue) || 0) / 100);
    } else {
      markup = Number(markupValue) || 0;
    }

    // Selling price = principal + markup (advance already deducted from base)
    const sellingPrice = totalPrincipal + markup;

    const monthlyEMI = months > 0 ? sellingPrice / months : 0;
    const principalPerInstallment = months > 0 ? totalPrincipal / months : 0;
    const profitPerInstallment = months > 0 ? markup / months : 0;

    const investorShare = markup * (profitPercent / 100);
    const platformShare = markup - investorShare;

    return {
      cost,
      advance,
      totalPrincipal,
      months,
      markup,
      sellingPrice,
      monthlyEMI,
      principalPerInstallment,
      profitPerInstallment,
      investorShare,
      platformShare,
      profitPercent,
      profit: markup,
    };
  }, [
    costPrice,
    markupType,
    markupValue,
    advancePayment,
    installmentMonths,
    investorProfitPercent,
  ]);
};