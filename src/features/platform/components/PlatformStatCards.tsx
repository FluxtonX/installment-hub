// src/features/platform/components/PlatformStatCards.tsx

import { Card, CardContent } from "@/components/ui/card";
import {
  Building2, TrendingUp, TrendingDown, Wallet,
  Receipt, PiggyBank, BarChart3, CircleDollarSign,
} from "lucide-react";
import {
  formatPKR,
  getTotalPlatformCapital,
  getTotalRealizedPlatformProfit,
  getTotalPlatformExpenses,
  getTotalPlatformWithdrawals,
  getPlatformNetBalance,
  getPurchases,
} from "@/lib/localStorage";

export const PlatformStatCards = () => {
  const totalCapital = getTotalPlatformCapital();
  const realizedProfit = getTotalRealizedPlatformProfit();
  const totalExpenses = getTotalPlatformExpenses();
  const totalWithdrawn = getTotalPlatformWithdrawals();
  const netBalance = getPlatformNetBalance();

  // Platform-funded purchases
  const purchases = getPurchases();
  const platformPurchases = purchases.filter(p => (p as any).fundingSource === "platform");
  const platformDeployed = platformPurchases
    .filter(p => p.status !== "completed")
    .reduce((s, p) => {
      const totalPrincipal = p.costPrice - p.advancePayment;
      const principalPerInstallment = p.installmentMonths > 0
        ? totalPrincipal / p.installmentMonths : 0;
      const paidFullCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
      return s + Math.max(0, totalPrincipal - principalPerInstallment * paidFullCount);
    }, 0);

  const pendingProfit = Math.max(0, realizedProfit - totalWithdrawn);

  const cards = [
    {
      label: "Platform Capital",
      value: formatPKR(totalCapital),
      sub: "Total added to system",
      icon: Building2,
      color: "text-primary",
      bg: "bg-primary/5",
    },
    {
      label: "Net Balance",
      value: formatPKR(netBalance),
      sub: "Capital + profit − costs",
      icon: PiggyBank,
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-950/20",
    },
    {
      label: "Realized Profit",
      value: formatPKR(realizedProfit),
      sub: "From paid installments",
      icon: TrendingUp,
      color: "text-violet-500",
      bg: "bg-violet-50 dark:bg-violet-950/20",
    },
    {
      label: "Pending Profit",
      value: formatPKR(pendingProfit),
      sub: "Not yet withdrawn",
      icon: CircleDollarSign,
      color: "text-amber-500",
      bg: "bg-amber-50 dark:bg-amber-950/20",
    },
    {
      label: "Total Expenses",
      value: formatPKR(totalExpenses),
      sub: "Office + operational",
      icon: Receipt,
      color: "text-rose-500",
      bg: "bg-rose-50 dark:bg-rose-950/20",
    },
    {
      label: "Total Withdrawn",
      value: formatPKR(totalWithdrawn),
      sub: "Profit taken out",
      icon: TrendingDown,
      color: "text-orange-500",
      bg: "bg-orange-50 dark:bg-orange-950/20",
    },
    {
      label: "Platform Deployed",
      value: formatPKR(platformDeployed),
      sub: `${platformPurchases.length} platform purchases`,
      icon: BarChart3,
      color: "text-blue-500",
      bg: "bg-blue-50 dark:bg-blue-950/20",
    },
    {
      label: "Platform Purchases",
      value: String(platformPurchases.length),
      sub: `${platformPurchases.filter(p => p.status === "completed").length} completed`,
      icon: Wallet,
      color: "text-foreground",
      bg: "bg-muted/40",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {cards.map(c => (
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