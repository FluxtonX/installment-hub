// src/lib/poolService.ts
// ─── Pool & Capital Calculations ─────────────────────────────────────────────
// Single source of truth for available/allocated capital across investors + platform

import { InvestorStore, PurchaseStore, PlatformCapitalStore, PlatformExpenseStore, PlatformWithdrawalStore } from "./storage";
import { calcNetAtRisk } from "./investorService";

export const PoolService = {

  // Total investor capital (sum of active investor.amount — never changes from installments)
  getInvestorTotal: (): number =>
    InvestorStore.getAll()
      .filter(i => i.status === "active")
      .reduce((s, i) => s + i.amount, 0),

  // Total platform capital ever added
  getPlatformTotal: (): number => PlatformCapitalStore.total(),

  // Available = (investorPool + platformPool) - netDeployed - platformOutflows
  getAvailable: (): number => {
    const investorPool = PoolService.getInvestorTotal();
    const platformPool = PoolService.getPlatformTotal();
    const totalPool = investorPool + platformPool;

    const netDeployed = PurchaseStore.getAll()
      .filter(p => p.status !== "completed")
      .reduce((sum, p) => sum + calcNetAtRisk(p), 0);

    const platformOutflows = PlatformExpenseStore.total() + PlatformWithdrawalStore.total();

    return Math.max(0, totalPool - netDeployed - platformOutflows);
  },

  // Allocated = all capital currently at risk across all active purchases
  getAllocated: (): number =>
    PurchaseStore.getAll()
      .filter(p => p.status !== "completed")
      .reduce((sum, p) => sum + calcNetAtRisk(p), 0),

  // Platform available balance (for platform-funded purchases)
  getPlatformAvailable: (): number =>
    Math.max(
      0,
      PlatformCapitalStore.total() - PlatformExpenseStore.total() - PlatformWithdrawalStore.total()
    ),
};