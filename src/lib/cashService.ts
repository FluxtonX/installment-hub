// src/lib/cashService.ts
// ─── Cash Balance Logic ───────────────────────────────────────────────────────

import { TransactionStore, PurchaseStore, PlatformWithdrawalStore, PlatformExpenseStore } from "./storage";
import { PoolService } from "./poolService";

export const CashService = {

  // Cash Balance = available pool + realized profit - investor withdrawals - platform withdrawals - expenses
  getBalance: (): number => {
    const availablePool = PoolService.getAvailable();
    const totalRealizedProfit = CashService.getTotalRealizedProfit();
    const investorWithdrawn = TransactionStore.getAll().filter(t => t.type === "withdraw").reduce((s, t) => s + t.amount, 0);
    const platformWithdrawn = PlatformWithdrawalStore.total();
    const platformExpenses = PlatformExpenseStore.total();

    return Math.max(0, availablePool + Math.round(totalRealizedProfit) - investorWithdrawn - platformWithdrawn - platformExpenses);
  },

  getTotalRealizedProfit: (): number =>
    PurchaseStore.getAll().reduce((sum, p) => {
      const totalExpectedProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
      const profitPerInstallment = p.installmentMonths > 0 ? totalExpectedProfit / p.installmentMonths : 0;
      const paidFullCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
      return sum + profitPerInstallment * paidFullCount;
    }, 0),

  getBreakdown: () => {
    const availablePool = PoolService.getAvailable();
    const purchases = PurchaseStore.getAll();

    const totalRealizedProfit = CashService.getTotalRealizedProfit();

    const investorRealizedProfit = purchases.reduce((sum, p) => {
      if (p.fundingSource === "platform") return sum;
      const totalExpectedProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
      const profitPerInstallment = p.installmentMonths > 0 ? totalExpectedProfit / p.installmentMonths : 0;
      const paidFullCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
      return sum + Math.round(profitPerInstallment * paidFullCount * (p.investorProfitPercent || 50) / 100);
    }, 0);

    const investorWithdrawn = TransactionStore.getAll().filter(t => t.type === "withdraw").reduce((s, t) => s + t.amount, 0);
    const platformWithdrawn = PlatformWithdrawalStore.total();
    const platformExpenses = PlatformExpenseStore.total();

    return {
      availablePool,
      investorProfit: investorRealizedProfit,
      platformProfit: Math.round(totalRealizedProfit) - investorRealizedProfit,
      totalRealizedProfit: Math.round(totalRealizedProfit),
      investorWithdrawn,
      platformWithdrawn,
      platformExpenses,
      balance: Math.max(0, availablePool + Math.round(totalRealizedProfit) - investorWithdrawn - platformWithdrawn - platformExpenses),
    };
  },
};