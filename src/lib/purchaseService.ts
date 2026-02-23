// src/lib/purchaseService.ts
// ─── EMI Purchase Business Logic ─────────────────────────────────────────────

import { PurchaseStore, TransactionStore, CashLedgerStore, InvestorStore } from "./storage";
import type { EMIPurchase, MonthlyProfit } from "./types";

export const PurchaseService = {

  // ─── CRUD ─────────────────────────────────────────────────────────────────

  getAll: () => PurchaseStore.getAll(),
  getById: (id: string) => PurchaseStore.getAll().find(p => p.id === id),
  add: (data: Omit<EMIPurchase, "id">) => PurchaseStore.add(data),
  update: (id: string, data: Partial<EMIPurchase>) => PurchaseStore.update(id, data),
  delete: (id: string) => PurchaseStore.delete(id),
  getByMonth: (month: string) => PurchaseStore.getAll().filter(p => p.date.startsWith(month)),

  // ─── Installment Payment ──────────────────────────────────────────────────

  recordInstallmentPayment: (purchaseId: string, paymentDate: string): void => {
    const purchase = PurchaseStore.getAll().find(p => p.id === purchaseId);
    if (!purchase) return;

    // Cash ledger audit entries
    const totalPrincipal = purchase.costPrice - purchase.advancePayment;
    const principalPerInstallment = purchase.installmentMonths > 0
      ? totalPrincipal / purchase.installmentMonths : 0;
    const totalExpectedProfit = purchase.sellingPrice - totalPrincipal;
    const profitPerInstallment = purchase.installmentMonths > 0
      ? totalExpectedProfit / purchase.installmentMonths : 0;

    if (principalPerInstallment > 0) {
      CashLedgerStore.add({ type: "installment_principal", amount: Math.round(principalPerInstallment), date: paymentDate, referenceId: purchase.id, notes: `Principal: ${purchase.customerName}` });
      CashLedgerStore.add({ type: "installment_profit", amount: Math.round(profitPerInstallment), date: paymentDate, referenceId: purchase.id, notes: `Profit: ${purchase.customerName}` });
    }

    // Investor principal recovery audit trail (no amount change)
    if (purchase.fundingSource !== "platform") {
      const activeInvestors = InvestorStore.getAll().filter(i => i.status === "active");
      const participatingInvestors = (purchase.investorId === "auto" || !purchase.investorId)
        ? activeInvestors
        : activeInvestors.filter(i => i.id === purchase.investorId);

      const participatingPool = participatingInvestors.reduce((s, i) => s + i.amount, 0);
      if (participatingPool > 0) {
        participatingInvestors.forEach(investor => {
          const share = investor.amount / participatingPool;
          const principalShare = Math.round(principalPerInstallment * share);
          if (principalShare > 0) {
            TransactionStore.add({
              investorId: investor.id,
              type: "principal_recovery",
              amount: principalShare,
              date: paymentDate,
              notes: `Principal: ${purchase.customerName} – ${purchase.itemName}`,
            });
          }
        });
      }
    }
  },

  // ─── Profit Calculations ──────────────────────────────────────────────────

  getTotalProfit: (): number =>
    PurchaseStore.getAll().reduce((s, p) => s + (p.sellingPrice - (p.costPrice - p.advancePayment)), 0),

  getTotalInvestorProfit: (): number =>
    PurchaseStore.getAll().reduce((sum, p) => {
      if (p.fundingSource === "platform") return sum;
      const profit = p.sellingPrice - (p.costPrice - p.advancePayment);
      return sum + Math.round(profit * (p.investorProfitPercent || 50) / 100);
    }, 0),

  getInvestorProfitForPurchase: (purchase: EMIPurchase): number => {
    if (purchase.fundingSource === "platform") return 0;
    const profit = purchase.sellingPrice - (purchase.costPrice - purchase.advancePayment);
    return Math.round(profit * (purchase.investorProfitPercent || 50) / 100);
  },

  // Monthly profits grouped by purchase date
  getMonthlyProfits: (months = 6): MonthlyProfit[] => {
    const monthMap = new Map<string, MonthlyProfit>();

    PurchaseStore.getAll().forEach(p => {
      const month = p.date.substring(0, 7);
      if (!monthMap.has(month)) monthMap.set(month, { month, totalProfit: 0, investorProfit: 0, platformProfit: 0, purchaseCount: 0 });
      const entry = monthMap.get(month)!;
      const profit = p.sellingPrice - (p.costPrice - p.advancePayment);
      const investorShare = p.fundingSource === "platform" ? 0 : Math.round(profit * (p.investorProfitPercent || 50) / 100);
      entry.totalProfit += profit;
      entry.investorProfit += investorShare;
      entry.platformProfit += profit - investorShare;
      entry.purchaseCount += 1;
    });

    return Array.from(monthMap.values())
      .sort((a, b) => b.month.localeCompare(a.month))
      .slice(0, months);
  },

  // Monthly profits grouped by when installments were actually PAID
  getPaidInstallmentProfitByMonth: (month: string): MonthlyProfit => {
    let totalProfit = 0, investorProfit = 0, platformProfit = 0, purchaseCount = 0;

    PurchaseStore.getAll().forEach(p => {
      const profitPerInstallment = p.installmentMonths > 0
        ? (p.sellingPrice - (p.costPrice - p.advancePayment)) / p.installmentMonths : 0;
      const paidThisMonth = (p.installmentReceipts || []).filter(r => r.type === "full" && r.date.startsWith(month)).length;
      if (paidThisMonth === 0) return;

      const monthProfit = profitPerInstallment * paidThisMonth;
      const invShare = p.fundingSource === "platform" ? 0 : Math.round(monthProfit * (p.investorProfitPercent || 50) / 100);
      totalProfit += monthProfit;
      investorProfit += invShare;
      platformProfit += monthProfit - invShare;
      purchaseCount += 1;
    });

    return { month, totalProfit: Math.round(totalProfit), investorProfit: Math.round(investorProfit), platformProfit: Math.round(platformProfit), purchaseCount };
  },

  getPaidInstallmentProfits: (months = 6): MonthlyProfit[] => {
    const now = new Date();
    return Array.from({ length: months }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return PurchaseService.getPaidInstallmentProfitByMonth(month);
    }).filter(m => m.purchaseCount > 0 || m.month === now.toISOString().substring(0, 7));
  },

  getCurrentMonthProfit: (): MonthlyProfit => {
    const month = new Date().toISOString().substring(0, 7);
    return PurchaseService.getPaidInstallmentProfitByMonth(month);
  },
};