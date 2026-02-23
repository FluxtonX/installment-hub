// src/lib/investorService.ts
// ─── Investor Business Logic ──────────────────────────────────────────────────
// All investor operations. Import from here in components, never from storage.ts directly.

import { InvestorStore, TransactionStore, PurchaseStore, CashLedgerStore } from "./storage";
import type { Investor, InvestorTransaction, InvestorMonthlyProfit } from "./types";
    import { PoolService } from"./poolService";

export const InvestorService = {

  // ─── CRUD ─────────────────────────────────────────────────────────────────

  getAll: () => InvestorStore.getAll(),
  getActive: () => InvestorStore.getAll().filter(i => i.status === "active"),
  getById: (id: string) => InvestorStore.getAll().find(i => i.id === id),
  add: (data: Omit<Investor, "id">) => InvestorStore.add(data),
  update: (id: string, data: Partial<Investor>) => InvestorStore.update(id, data),
  delete: (id: string) => InvestorStore.delete(id),

  // ─── Capital Actions ──────────────────────────────────────────────────────

  increaseInvestment: (investorId: string, amount: number, notes?: string, receipt?: string) => {
    const investor = InvestorStore.getAll().find(i => i.id === investorId);
    if (!investor) return;
    InvestorStore.update(investorId, { amount: investor.amount + amount });
    TransactionStore.add({ investorId, type: "increase", amount, date: today(), notes, receipt });
    CashLedgerStore.add({ type: "investment", amount, date: today(), referenceId: investorId, notes: `Capital increase: ${investor.name}` });
  },

  decreaseInvestment: (investorId: string, amount: number, notes?: string, receipt?: string) => {
    const investor = InvestorStore.getAll().find(i => i.id === investorId);
    if (!investor) return;
    if (investor.amount < amount) throw new Error("Cannot decrease more than current investment");
    InvestorStore.update(investorId, { amount: investor.amount - amount });
    TransactionStore.add({ investorId, type: "decrease", amount, date: today(), notes, receipt });
  },

  reinvestProfit: (investorId: string, amount: number, receipt?: string) => {
    const investor = InvestorStore.getAll().find(i => i.id === investorId);
    if (!investor) return;
    InvestorStore.update(investorId, { amount: investor.amount + amount });
    TransactionStore.add({ investorId, type: "reinvest", amount, date: today(), receipt });
  },

  withdrawProfit: (investorId: string, amount: number, withdrawType: "full" | "custom", date: string, notes?: string, receipt?: string) => {
    if (withdrawType === "full") InvestorStore.update(investorId, { profitDate: date });
    TransactionStore.add({ investorId, type: "withdraw", amount, date, notes, receipt, withdrawType });
    CashLedgerStore.add({ type: "investor_withdraw", amount, date, referenceId: investorId, notes: `Profit withdrawal (${withdrawType})` });
  },

  recordPrincipalRecovery: (investorId: string, amount: number, date: string, notes?: string) => {
    // Audit trail only — does NOT change investor.amount
    TransactionStore.add({ investorId, type: "principal_recovery", amount, date, notes });
  },

  // ─── Transaction Queries ──────────────────────────────────────────────────

  getTransactions: (investorId: string): InvestorTransaction[] =>
    TransactionStore.getByInvestor(investorId),

  hasFullWithdrawalInMonth: (investorId: string, month: string): boolean =>
    TransactionStore.getByInvestor(investorId).some(
      t => t.type === "withdraw" && t.withdrawType === "full" && t.date.startsWith(month)
    ),

  getMonthlyWithdrawals: (investorId: string, month: string): number =>
    TransactionStore.getByInvestor(investorId)
      .filter(t => t.type === "withdraw" && t.date.startsWith(month))
      .reduce((s, t) => s + t.amount, 0),

  // ─── Profit Calculations ──────────────────────────────────────────────────

  getEarnedProfit: (investorId: string): number => {
    const investor = InvestorStore.getAll().find(i => i.id === investorId);
    if (!investor) return 0;

    const activeInvestors = InvestorStore.getAll().filter(i => i.status === "active");
    const totalActivePool = activeInvestors.reduce((s, i) => s + i.amount, 0);
    const purchases = PurchaseStore.getAll();

    const grossRealized = purchases.reduce((sum, p) => {
      if (p.fundingSource === "platform") return sum; // platform purchases excluded

      const totalExpectedProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
      const profitPerInstallment = p.installmentMonths > 0 ? totalExpectedProfit / p.installmentMonths : 0;
      const paidFullCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
      const realized = profitPerInstallment * paidFullCount;
      const investorRealized = Math.round(realized * (p.investorProfitPercent || 50) / 100);

      if (p.investorId === investorId) return sum + investorRealized;
      if ((p.investorId === "auto" || !p.investorId) && totalActivePool > 0) {
        return sum + Math.round(investorRealized * investor.amount / totalActivePool);
      }
      return sum;
    }, 0);

    const deducted = TransactionStore.getByInvestor(investorId)
      .filter(t => t.type === "withdraw" || t.type === "reinvest")
      .reduce((s, t) => s + t.amount, 0);

    return Math.max(0, grossRealized - deducted);
  },

  getCapitalDeployed: (investorId: string): number => {
    const investor = InvestorStore.getAll().find(i => i.id === investorId);
    if (!investor) return 0;

    const activeInvestors = InvestorStore.getAll().filter(i => i.status === "active");
    const totalActivePool = activeInvestors.reduce((s, i) => s + i.amount, 0);

    return PurchaseStore.getAll()
      .filter(p => p.status !== "completed" && p.fundingSource !== "platform" && p.investorId !== "platform")
      .reduce((sum, p) => {
        const netAtRisk = calcNetAtRisk(p);
        if (p.investorId === investorId) return sum + netAtRisk;
        if ((p.investorId === "auto" || !p.investorId) && totalActivePool > 0) {
          return sum + Math.round(netAtRisk * investor.amount / totalActivePool);
        }
        return sum;
      }, 0);
  },

  getMonthlyProfits: (investorId: string, months = 6): InvestorMonthlyProfit[] => {
    const investor = InvestorStore.getAll().find(i => i.id === investorId);
    if (!investor) return [];

    const activeInvestors = InvestorStore.getAll().filter(i => i.status === "active");
    const totalActivePool = activeInvestors.reduce((s, i) => s + i.amount, 0);
    const monthMap = new Map<string, InvestorMonthlyProfit>();

    PurchaseStore.getAll()
      .filter(p => p.fundingSource !== "platform")
      .forEach(p => {
        const totalExpectedProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
        const profitPerInstallment = p.installmentMonths > 0 ? totalExpectedProfit / p.installmentMonths : 0;
        const investorProfitPerInstallment = profitPerInstallment * (p.investorProfitPercent || 50) / 100;

        let shareMultiplier = 0;
        if (p.investorId === investorId) shareMultiplier = 1;
        else if ((p.investorId === "auto" || !p.investorId) && totalActivePool > 0) {
          shareMultiplier = investor.amount / totalActivePool;
        }
        if (shareMultiplier === 0) return;

        (p.installmentReceipts || []).filter(r => r.type === "full").forEach(r => {
          const month = r.date.substring(0, 7);
          const profit = Math.round(investorProfitPerInstallment * shareMultiplier);
          if (!monthMap.has(month)) monthMap.set(month, { month, profit: 0, purchaseCount: 0 });
          const entry = monthMap.get(month)!;
          entry.profit += profit;
          entry.purchaseCount += 1;
        });
      });

    return Array.from(monthMap.values())
      .sort((a, b) => b.month.localeCompare(a.month))
      .slice(0, months);
  },

  getPurchases: (investorId: string) => {
    const activeInvestors = InvestorStore.getAll().filter(i => i.status === "active");
    return PurchaseStore.getAll().filter(p => {
      if (p.investorId === investorId) return true;
      if (p.investorId === "auto" || !p.investorId) {
        return activeInvestors.some(i => i.id === investorId);
      }
      return false;
    });
  },

  // ─── Aggregate Stats ──────────────────────────────────────────────────────

  getAggregateStats: () => {
    const investors = InvestorStore.getAll();
    const active = investors.filter(i => i.status === "active");
    const totalCapital = active.reduce((s, i) => s + i.amount, 0);

    // Import pool helpers inline to avoid circular deps

    const availablePool = PoolService.getAvailable();
    const allocatedCapital = PoolService.getAllocated();

    const totalEarnedProfit = active.reduce((s, i) => s + InvestorService.getEarnedProfit(i.id), 0);
    const allTx = TransactionStore.getAll();
    const totalWithdrawn = allTx.filter(t => t.type === "withdraw").reduce((s, t) => s + t.amount, 0);
    const totalReinvested = allTx.filter(t => t.type === "reinvest").reduce((s, t) => s + t.amount, 0);

    return {
      totalInvestors: investors.length,
      activeInvestors: active.length,
      totalCapital,
      availablePool,
      allocatedCapital,
      totalEarnedProfit,
      pendingWithdraw: Math.max(0, totalEarnedProfit - totalWithdrawn - totalReinvested),
      totalWithdrawn,
    };
  },
};

// ─── Shared helper (internal) ─────────────────────────────────────────────────
export function calcNetAtRisk(p: { costPrice: number; advancePayment: number; installmentMonths: number; installmentReceipts?: { type: string }[] }): number {
  const totalPrincipal = p.costPrice - p.advancePayment;
  const principalPerInstallment = p.installmentMonths > 0 ? totalPrincipal / p.installmentMonths : 0;
  const paidFullCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
  return Math.max(0, totalPrincipal - principalPerInstallment * paidFullCount);
}

function today(): string {
  return new Date().toISOString().split("T")[0];
}