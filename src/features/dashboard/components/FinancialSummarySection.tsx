import { Users, Wallet, TrendingDown, TrendingUp, Banknote, AlertCircle } from "lucide-react";
import { StatCard } from "./StatCard";
import { formatPKR, getTotalInvestmentPool, getAvailablePool, getPurchases, getInvestors } from "@/lib/localStorage";
import { getCashBalance } from "@/lib/cashLedger";

export const FinancialSummarySection = () => {
  const totalCapital = getTotalInvestmentPool();
  const purchases = getPurchases();
  const investors = getInvestors();

  const capitalDeployed = purchases
    .filter(p => p.status !== "completed")
    .reduce((s, p) => s + p.costPrice, 0);

  const availableCapital = totalCapital - capitalDeployed;
  const cashBalance = getCashBalance();

  const outstandingReceivables = purchases
    .filter(p => p.status === "active" || p.status === "overdue")
    .reduce((s, p) => s + p.remainingAmount, 0);

  const roiPercent = totalCapital > 0
    ? ((purchases.reduce((s, p) => s + (p.sellingPrice - (p.costPrice - p.advancePayment)), 0) / totalCapital) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Financial Summary</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard title="Total Investors" value={String(investors.length)}
          sub={`${investors.filter(i => i.status === "active").length} active`}
          icon={Users} color="text-primary" />
        <StatCard title="Total Capital" value={formatPKR(totalCapital)}
          sub="Active investors" icon={Wallet} color="text-emerald-500" />
        <StatCard title="Capital Deployed" value={formatPKR(capitalDeployed)}
          sub="In active purchases" icon={TrendingDown} color="text-amber-500" />
        <StatCard title="Available Capital" value={formatPKR(availableCapital)}
          sub="Ready to deploy" icon={TrendingUp} color="text-blue-500" />
        <StatCard title="Cash Balance" value={formatPKR(cashBalance)}
          sub="Real liquidity" icon={Banknote} color="text-violet-500" />
        <StatCard title="Receivables" value={formatPKR(outstandingReceivables)}
          sub={`ROI: ${roiPercent}%`} icon={AlertCircle} color="text-rose-500" />
      </div>
    </div>
  );
};