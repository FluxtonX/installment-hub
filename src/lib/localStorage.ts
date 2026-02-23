// src/lib/localStorage.ts
// ─── Backward Compatible Re-exports ──────────────────────────────────────────
// This file keeps all existing component imports working unchanged.
// Internally everything now delegates to the service layer.
//
// File structure:
//   src/lib/types.ts           — all interfaces
//   src/lib/storage.ts         — raw localStorage CRUD (swap for API calls)
//   src/lib/investorService.ts — investor logic
//   src/lib/purchaseService.ts — EMI purchase logic
//   src/lib/platformService.ts — platform capital/expenses/withdrawals
//   src/lib/poolService.ts     — available/allocated pool calculations
//   src/lib/cashService.ts     — cash balance
//   src/lib/financeUtils.ts    — formatPKR, formatMonth, helpers

export type {
  Investor, InvestorTransaction, EMIPurchase, PlatformSettings,
  PlatformCapital, PlatformExpense, PlatformWithdrawal, CashTransaction,
  MonthlyProfit, InvestorMonthlyProfit, Witness, InstallmentReceipt,
} from "./types";

export { SettingsStore as _SettingsStore } from "./storage";
  import { CashLedgerStore } from "./storage"; 
import { InvestorStore, TransactionStore, PurchaseStore, SettingsStore } from "./storage";
import { InvestorService } from "./investorService";
import { PurchaseService } from "./purchaseService";
import { PlatformService } from "./platformService";
import { PoolService } from "./poolService";
import { CashService } from "./cashService";
import { formatPKR, formatMonth, calculateSellingPrice, calculateMonthlyInstallment } from "./financeUtils";

export { formatPKR, formatMonth, calculateSellingPrice, calculateMonthlyInstallment };

// ─── Investors ────────────────────────────────────────────────────────────────
export const getInvestors = () => InvestorService.getAll();
export const addInvestor = (data: any) => InvestorStore.add(data);
export const updateInvestor = (id: string, data: any) => InvestorStore.update(id, data);
export const deleteInvestor = (id: string) => InvestorStore.delete(id);

// ─── Purchases ────────────────────────────────────────────────────────────────
export const getPurchases = () => PurchaseService.getAll();
export const addPurchase = (data: any) => PurchaseService.add(data);
export const updatePurchase = (id: string, data: any) => PurchaseService.update(id, data);
export const deletePurchase = (id: string) => PurchaseService.delete(id);

// ─── Settings ─────────────────────────────────────────────────────────────────
export const getSettings = () => SettingsStore.get();
export const saveSettings = (s: any) => SettingsStore.save(s);

// ─── Investor Transactions ────────────────────────────────────────────────────
export const getTransactions = () => TransactionStore.getAll();
export const addTransaction = (data: any) => TransactionStore.add(data);
export const getTransactionsForInvestor = (id: string) => TransactionStore.getByInvestor(id);
export const getInvestorEarnedProfit = (id: string) => InvestorService.getEarnedProfit(id);
export const getInvestorCapitalDeployed = (id: string) => InvestorService.getCapitalDeployed(id);
export const getInvestorMonthlyProfits = (id: string, months?: number) => InvestorService.getMonthlyProfits(id, months);
export const getPurchasesForInvestor = (id: string) => InvestorService.getPurchases(id);
export const getInvestorAggregateStats = () => InvestorService.getAggregateStats();

// ─── Investor Actions ─────────────────────────────────────────────────────────
export const increaseInvestment = (id: string, amount: number, notes?: string, receipt?: string) => InvestorService.increaseInvestment(id, amount, notes, receipt);
export const decreaseInvestment = (id: string, amount: number, notes?: string, receipt?: string) => InvestorService.decreaseInvestment(id, amount, notes, receipt);
export const reinvestProfit = (id: string, amount: number, receipt?: string) => InvestorService.reinvestProfit(id, amount, receipt);
export const withdrawProfit = (id: string, amount: number, type: "full" | "custom", date: string, notes?: string, receipt?: string) => InvestorService.withdrawProfit(id, amount, type, date, notes, receipt);
export const hasFullWithdrawalInMonth = (id: string, month: string) => InvestorService.hasFullWithdrawalInMonth(id, month);
export const getMonthlyWithdrawals = (id: string, month: string) => InvestorService.getMonthlyWithdrawals(id, month);
export const recordInstallmentPrincipalRecovery = (purchase: any, date: string) => PurchaseService.recordInstallmentPayment(purchase.id, date);

// ─── Pool ─────────────────────────────────────────────────────────────────────
export const getTotalInvestmentPool = () => PoolService.getInvestorTotal();
export const getAvailablePool = () => PoolService.getAvailable();
export const getAllocatedCapital = () => PoolService.getAllocated();

// ─── Platform ─────────────────────────────────────────────────────────────────
export const getPlatformCapitalEntries = () => PlatformService.getCapitalEntries();
export const addPlatformCapital = (data: any) => PlatformService.addCapital(data);
export const deletePlatformCapital = (id: string) => PlatformService.deleteCapital(id);
export const getTotalPlatformCapital = () => PlatformService.getTotalCapital();

export const getPlatformExpenses = () => PlatformService.getExpenses();
export const addPlatformExpense = (data: any) => PlatformService.addExpense(data);
export const updatePlatformExpense = (id: string, data: any) => PlatformService.updateExpense(id, data);
export const deletePlatformExpense = (id: string) => PlatformService.deleteExpense(id);
export const getTotalPlatformExpenses = () => PlatformService.getTotalExpenses();
export const getPlatformExpensesByCategory = () => PlatformService.getExpensesByCategory();

export const getPlatformWithdrawals = () => PlatformService.getWithdrawals();
export const addPlatformWithdrawal = (data: any) => PlatformService.addWithdrawal(data);
export const deletePlatformWithdrawal = (id: string) => PlatformService.deleteWithdrawal(id);
export const getTotalPlatformWithdrawals = () => PlatformService.getTotalWithdrawals();
export const getTotalRealizedPlatformProfit = () => PlatformService.getRealizedProfit();
export const getPlatformNetBalance = () => PlatformService.getNetBalance();
export const getPlatformAggregateStats = () => PlatformService.getAggregateStats();

// ─── Profit / Monthly ─────────────────────────────────────────────────────────
export const getTotalProfit = () => PurchaseService.getTotalProfit();
export const getTotalInvestorProfit = () => PurchaseService.getTotalInvestorProfit();
export const getTotalPlatformProfit = () => PurchaseService.getTotalProfit() - PurchaseService.getTotalInvestorProfit();
export const getInvestorProfitForPurchase = (p: any) => PurchaseService.getInvestorProfitForPurchase(p);
export const getMonthlyProfits = (months?: number) => PurchaseService.getMonthlyProfits(months);
export const getPurchasesByMonth = (month: string) => PurchaseService.getByMonth(month);
export const getCurrentMonthProfit = () => PurchaseService.getCurrentMonthProfit();
export const getPaidInstallmentProfitByMonth = (month: string) => PurchaseService.getPaidInstallmentProfitByMonth(month);
export const getPaidInstallmentProfits = (months?: number) => PurchaseService.getPaidInstallmentProfits(months);

// ─── Cash ─────────────────────────────────────────────────────────────────────
export const getCashBalance = () => CashService.getBalance();
export const getCashBreakdown = () => CashService.getBreakdown();
export const getCashTransactions = () => {

  return CashLedgerStore.getAll();
};
export const addCashTransaction = (data: any) => {

  return CashLedgerStore.add(data);
};