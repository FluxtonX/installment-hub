// src/features/investor/components/InvestorStatCards.tsx

import { Card, CardContent } from "@/components/ui/card";
import { Users, Wallet, TrendingUp, PiggyBank, BarChart3, CircleDollarSign, Clock, ArrowDownCircle } from "lucide-react";
import { getInvestorAggregateStats, formatPKR } from "@/lib/localStorage";

export const InvestorStatCards = () => {
  const s = getInvestorAggregateStats();

  const cards = [
    {
      label: "Total Investors",
      value: String(s.totalInvestors),
      sub: `${s.activeInvestors} active`,
      icon: Users,
      color: "text-foreground",
      bg: "bg-muted/40",
    },
    {
      label: "Active Investors",
      value: String(s.activeInvestors),
      sub: `${s.totalInvestors - s.activeInvestors} inactive`,
      icon: Users,
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-950/20",
    },
    {
      label: "Total Capital",
      value: formatPKR(s.totalCapital),
      sub: "All active investors",
      icon: Wallet,
      color: "text-primary",
      bg: "bg-primary/5",
    },
    {
      label: "Available Pool",
      value: formatPKR(s.availablePool),
      sub: "Ready to deploy",
      icon: PiggyBank,
      color: "text-blue-500",
      bg: "bg-blue-50 dark:bg-blue-950/20",
    },
    {
      label: "Allocated Capital",
      value: formatPKR(s.allocatedCapital),
      sub: "In active purchases",
      icon: BarChart3,
      color: "text-amber-500",
      bg: "bg-amber-50 dark:bg-amber-950/20",
    },
    {
      label: "Total Earned Profit",
      value: formatPKR(s.totalEarnedProfit),
      sub: "From paid installments",
      icon: TrendingUp,
      color: "text-violet-500",
      bg: "bg-violet-50 dark:bg-violet-950/20",
    },
    {
      label: "Pending Withdraw",
      value: formatPKR(s.pendingWithdraw),
      sub: "Earned but not withdrawn",
      icon: Clock,
      color: "text-orange-500",
      bg: "bg-orange-50 dark:bg-orange-950/20",
    },
    {
      label: "Total Withdrawn",
      value: formatPKR(s.totalWithdrawn),
      sub: "All time withdrawals",
      icon: ArrowDownCircle,
      color: "text-rose-500",
      bg: "bg-rose-50 dark:bg-rose-950/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {cards.map((c) => (
        <Card key={c.label} className={`card-shadow ${c.bg}`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-muted-foreground font-medium">{c.label}</p>
              <c.icon className={`h-4 w-4 ${c.color} opacity-70`} />
            </div>
            <p className={`text-xl font-bold ${c.color}`}>{c.value}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{c.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};