// src/features/investor/components/InvestorStatCards.tsx
// ✅ UPDATED: 8 cards in 2 rows — Capital flow (Row 1) + Profit flow (Row 2)

import { Users, UserCheck, Wallet, Landmark, Lock, TrendingUp, Clock, ArrowDownCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { type LucideIcon } from "lucide-react";
import {
  getInvestors,
  getInvestorEarnedProfit,
  getTotalInvestmentPool,
  getAvailablePool,
  getTransactionsForInvestor,
  formatPKR,
} from "@/lib/localStorage";

interface StatCardProps {
  title: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
}

const StatCard = ({ title, value, sub, icon: Icon, color, bgColor }: StatCardProps) => (
  <Card className="card-shadow">
    <CardContent className="p-5">
      <div className={`inline-flex p-2 rounded-lg mb-3 ${bgColor}`}>
        <Icon className={`h-4 w-4 ${color}`} />
      </div>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-muted-foreground mt-1 font-medium">{title}</p>
      {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
    </CardContent>
  </Card>
);

export const InvestorStatCards = () => {
  const investors = getInvestors();
  const activeCount = investors.filter(i => i.status === "active").length;

  // ── Capital ────────────────────────────────────────────────────────────────
  const totalCapital = getTotalInvestmentPool();
  const availablePool = getAvailablePool();
  const allocatedCapital = Math.max(0, totalCapital - availablePool);

  // ── Profit ─────────────────────────────────────────────────────────────────
  const totalEarnedProfit = investors.reduce((sum, inv) =>
    sum + getInvestorEarnedProfit(inv.id), 0);

  const totalWithdrawn = investors.reduce((sum, inv) => {
    const txs = getTransactionsForInvestor(inv.id);
    return sum + txs.filter(t => t.type === "withdraw").reduce((s, t) => s + t.amount, 0);
  }, 0);

  const totalReinvested = investors.reduce((sum, inv) => {
    const txs = getTransactionsForInvestor(inv.id);
    return sum + txs.filter(t => t.type === "reinvest").reduce((s, t) => s + t.amount, 0);
  }, 0);

  // Pending = earned but NOT yet withdrawn or reinvested
  const pendingProfit = Math.max(0, totalEarnedProfit - totalWithdrawn - totalReinvested);

  // ── Row 1: Capital ─────────────────────────────────────────────────────────
  const row1: StatCardProps[] = [
    {
      title: "Total Investors",
      value: String(investors.length),
      sub: `${activeCount} active`,
      icon: Users,
      color: "text-foreground",
      bgColor: "bg-muted",
    },
    {
      title: "Active Investors",
      value: String(activeCount),
      sub: `${investors.length - activeCount} inactive`,
      icon: UserCheck,
      color: "text-amber-500",
      bgColor: "bg-amber-50 dark:bg-amber-950/30",
    },
    {
      title: "Total Capital",
      value: formatPKR(totalCapital),
      sub: "All investor funds",
      icon: Wallet,
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950/20",
    },
    {
      title: "Available Pool",
      value: formatPKR(availablePool),
      sub: "Ready to deploy",
      icon: Landmark,
      color: "text-emerald-500",
      bgColor: "bg-emerald-50 dark:bg-emerald-950/20",
    },
  ];

  // ── Row 2: Profit ──────────────────────────────────────────────────────────
  const row2: StatCardProps[] = [
    {
      title: "Allocated Capital",
      value: formatPKR(allocatedCapital),
      sub: "Locked in active EMIs",
      icon: Lock,
      color: "text-violet-500",
      bgColor: "bg-violet-50 dark:bg-violet-950/20",
    },
    {
      title: "Total Earned Profit",
      value: formatPKR(totalEarnedProfit),
      sub: "Across all investors",
      icon: TrendingUp,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50 dark:bg-emerald-950/20",
    },
    {
      title: "Pending Withdraw",      // ← NEW: earned but not paid out yet
      value: formatPKR(pendingProfit),
      sub: "Earned, not yet paid out",
      icon: Clock,
      color: "text-orange-500",
      bgColor: "bg-orange-50 dark:bg-orange-950/20",
    },
    {
      title: "Total Withdrawn",       // ← NEW: profit already paid out
      value: formatPKR(totalWithdrawn),
      sub: "All-time profit paid out",
      icon: ArrowDownCircle,
      color: "text-rose-500",
      bgColor: "bg-rose-50 dark:bg-rose-950/20",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Row 1 — Capital overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {row1.map(c => <StatCard key={c.title} {...c} />)}
      </div>
      {/* Row 2 — Profit overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {row2.map(c => <StatCard key={c.title} {...c} />)}
      </div>
    </div>
  );
};