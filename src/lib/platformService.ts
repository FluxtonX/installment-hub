// src/lib/platformService.ts
// ─── Platform Business Logic ──────────────────────────────────────────────────

import { PlatformCapitalStore, PlatformExpenseStore, PlatformWithdrawalStore, CashLedgerStore, PurchaseStore } from "./storage";
import type { PlatformCapital, PlatformExpense, PlatformWithdrawal } from "./types";

export const PlatformService = {

  // ─── Capital ──────────────────────────────────────────────────────────────

  getCapitalEntries: () => PlatformCapitalStore.getAll(),
  getTotalCapital: () => PlatformCapitalStore.total(),

  addCapital: (data: Omit<PlatformCapital, "id">): PlatformCapital => {
    const entry = PlatformCapitalStore.add(data);
    CashLedgerStore.add({ type: "investment", amount: data.amount, date: data.date, referenceId: entry.id, notes: `Platform capital: ${data.notes || ""}` });
    return entry;
  },

  deleteCapital: (id: string) => PlatformCapitalStore.delete(id),

  // ─── Expenses ─────────────────────────────────────────────────────────────

  getExpenses: () => PlatformExpenseStore.getAll(),
  getTotalExpenses: () => PlatformExpenseStore.total(),
  getExpensesByCategory: () => PlatformExpenseStore.byCategory(),

  addExpense: (data: Omit<PlatformExpense, "id">): PlatformExpense => {
    const expense = PlatformExpenseStore.add(data);
    CashLedgerStore.add({ type: "platform_withdraw", amount: data.amount, date: data.date, referenceId: expense.id, notes: `Expense [${data.category}]: ${data.description}` });
    return expense;
  },

  updateExpense: (id: string, data: Partial<PlatformExpense>) => PlatformExpenseStore.update(id, data),
  deleteExpense: (id: string) => PlatformExpenseStore.delete(id),

  // ─── Withdrawals ──────────────────────────────────────────────────────────

  getWithdrawals: () => PlatformWithdrawalStore.getAll(),
  getTotalWithdrawals: () => PlatformWithdrawalStore.total(),

  addWithdrawal: (data: Omit<PlatformWithdrawal, "id">): PlatformWithdrawal => {
    const withdrawal = PlatformWithdrawalStore.add(data);
    CashLedgerStore.add({ type: "platform_withdraw", amount: data.amount, date: data.date, referenceId: withdrawal.id, notes: `Platform profit withdrawal: ${data.notes || ""}` });
    return withdrawal;
  },

  deleteWithdrawal: (id: string) => PlatformWithdrawalStore.delete(id),

  // ─── Profit Calculations ──────────────────────────────────────────────────

  getRealizedProfit: (): number =>
    PurchaseStore.getAll().reduce((sum, p) => {
      const totalExpectedProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
      const profitPerInstallment = p.installmentMonths > 0 ? totalExpectedProfit / p.installmentMonths : 0;
      const paidFullCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
      const realized = profitPerInstallment * paidFullCount;

      if (p.fundingSource === "platform") return sum + Math.round(realized);
      const platformPercent = 100 - (p.investorProfitPercent || 50);
      return sum + Math.round(realized * platformPercent / 100);
    }, 0),

  getNetBalance: (): number => {
    const capital = PlatformCapitalStore.total();
    const profit = PlatformService.getRealizedProfit();
    const expenses = PlatformExpenseStore.total();
    const withdrawn = PlatformWithdrawalStore.total();
    return Math.max(0, capital + profit - expenses - withdrawn);
  },

  getAvailableToWithdraw: (): number =>
    Math.max(0, PlatformService.getRealizedProfit() - PlatformWithdrawalStore.total()),

  // ─── Aggregate Stats ──────────────────────────────────────────────────────

  getAggregateStats: () => {
    const purchases = PurchaseStore.getAll();
    const platformPurchases = purchases.filter(p => p.fundingSource === "platform");

    const platformDeployed = platformPurchases
      .filter(p => p.status !== "completed")
      .reduce((s, p) => {
        const totalPrincipal = p.costPrice - p.advancePayment;
        const perInstallment = p.installmentMonths > 0 ? totalPrincipal / p.installmentMonths : 0;
        const paid = (p.installmentReceipts || []).filter(r => r.type === "full").length;
        return s + Math.max(0, totalPrincipal - perInstallment * paid);
      }, 0);

    const realizedProfit = PlatformService.getRealizedProfit();
    const totalWithdrawn = PlatformWithdrawalStore.total();

    return {
      totalCapital: PlatformCapitalStore.total(),
      netBalance: PlatformService.getNetBalance(),
      realizedProfit,
      pendingProfit: Math.max(0, realizedProfit - totalWithdrawn),
      totalExpenses: PlatformExpenseStore.total(),
      totalWithdrawn,
      platformDeployed,
      platformPurchaseCount: platformPurchases.length,
    };
  },
};