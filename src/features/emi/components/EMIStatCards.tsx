import { Package, CreditCard, CheckCircle, Wallet, AlertCircle, TrendingUp, PieChart, BarChart3, Percent, DollarSign } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  getPurchases, getAvailablePool, getTotalProfit,
  getTotalInvestorProfit, getTotalPlatformProfit,
  getPaidInstallmentProfitByMonth, formatPKR,
} from "@/lib/localStorage";

interface StatCardProps {
  title: string;
  value: string;
  sub?: string;
  note?: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  badge?: { label: string; color: string };
}

const StatCard = ({ title, value, sub, note, icon: Icon, color, bgColor, badge }: StatCardProps) => (
  <Card className="card-shadow">
    <CardContent className="p-4">
      <div className="flex items-start justify-between mb-2">
        <div className={`inline-flex p-1.5 rounded-lg ${bgColor}`}>
          <Icon className={`h-4 w-4 ${color}`} />
        </div>
        {badge && (
          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${badge.color}`}>
            {badge.label}
          </span>
        )}
      </div>
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-muted-foreground mt-1 font-medium">{title}</p>
      {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
      {note && <p className="text-[10px] text-muted-foreground opacity-60 italic mt-0.5">{note}</p>}
    </CardContent>
  </Card>
);

// ─── Realized Profit Card (special multi-line card) ───────────────────────────
const RealizedProfitCard = () => {
  const currentMonth = new Date().toISOString().substring(0, 7);
  const data = getPaidInstallmentProfitByMonth(currentMonth);

  const monthLabel = new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });

  return (
    <Card className="card-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="inline-flex p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20">
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </div>
          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30">
            {monthLabel}
          </span>
        </div>
        <p className="text-xl font-bold text-emerald-500">{formatPKR(data.totalProfit)}</p>
        <p className="text-xs text-muted-foreground mt-1 font-medium">Realized Profit</p>
        <div className="flex gap-2 mt-1.5 flex-wrap">
          <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 px-1.5 py-0.5 rounded">
            Inv: {formatPKR(data.investorProfit)}
          </span>
          <span className="text-[10px] bg-violet-50 dark:bg-violet-950/20 text-violet-600 px-1.5 py-0.5 rounded">
            Plt: {formatPKR(data.platformProfit)}
          </span>
        </div>
        <p className="text-[10px] text-muted-foreground mt-1 opacity-60">
          {data.purchaseCount} installments paid
        </p>
      </CardContent>
    </Card>
  );
};

// ─── Platform Profit Card (special card) ─────────────────────────────────────
const PlatformProfitCard = () => {
  const purchases = getPurchases();

  // A. Total Platform Profit (Future)
  const totalPlatformProfit = getTotalPlatformProfit();

  // B. Realized Platform Profit (from paid installments only)
  const realizedPlatformProfit = purchases.reduce((sum, p) => {
    const totalProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
    const profitPerInstallment = p.installmentMonths > 0 ? totalProfit / p.installmentMonths : 0;
    const investorPerInstallment = Math.round(profitPerInstallment * (p.investorProfitPercent || 50) / 100);
    const platformPerInstallment = profitPerInstallment - investorPerInstallment;
    const paidCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
    return sum + platformPerInstallment * paidCount;
  }, 0);

  return (
    <Card className="card-shadow border-violet-200 dark:border-violet-800">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="inline-flex p-1.5 rounded-lg bg-violet-100 dark:bg-violet-950/30">
            <PieChart className="h-4 w-4 text-violet-600" />
          </div>
          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-700 dark:bg-violet-950/30">
            Platform Only
          </span>
        </div>
        <p className="text-xl font-bold text-violet-600">{formatPKR(totalPlatformProfit)}</p>
        <p className="text-xs text-muted-foreground mt-1 font-medium">Platform Profit</p>
        <div className="mt-1.5 space-y-0.5">
          <div className="flex justify-between text-[10px]">
            <span className="text-muted-foreground">Future (all EMIs):</span>
            <span className="text-violet-600 font-medium">{formatPKR(totalPlatformProfit)}</span>
          </div>
          <div className="flex justify-between text-[10px]">
            <span className="text-muted-foreground">Realized (paid):</span>
            <span className="text-violet-500 font-medium">{formatPKR(Math.round(realizedPlatformProfit))}</span>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground mt-1.5 opacity-60 italic">
          Not distributed to investors
        </p>
      </CardContent>
    </Card>
  );
};

// ─── Main Export ──────────────────────────────────────────────────────────────
export const EMIStatCards = () => {
  const purchases = getPurchases();
  const availablePool = getAvailablePool();

  const active = purchases.filter(p => p.status === "active");
  const completed = purchases.filter(p => p.status === "completed");
  const overdue = purchases.filter(p => p.status === "overdue");

  // Row 1 — Operational
  const capitalDeployed = purchases
    .filter(p => p.status !== "completed")
    .reduce((s, p) => s + p.costPrice, 0);

  // Row 2 — Financial Health
  const outstandingReceivables = purchases
    .filter(p => p.status === "active" || p.status === "overdue")
    .reduce((s, p) => s + p.remainingAmount, 0);

  const totalExpectedProfit = getTotalProfit();
  const totalInvestorProfit = getTotalInvestorProfit();

  // Collection rate
  const totalScheduled = active.reduce((s, p) => s + p.installmentMonths, 0);
  const totalPaid = active.reduce((s, p) => s + p.paidInstallments, 0);
  const collectionRate = totalScheduled > 0
    ? ((totalPaid / totalScheduled) * 100).toFixed(1)
    : "0.0";

  // Row 1 cards
  const row1: StatCardProps[] = [
    {
      title: "Total Purchases",
      value: String(purchases.length),
      sub: `${overdue.length > 0 ? `${overdue.length} overdue` : "No overdue"}`,
      icon: Package,
      color: "text-foreground",
      bgColor: "bg-muted",
    },
    {
      title: "Active EMIs",
      value: String(active.length),
      sub: "Currently running",
      icon: CreditCard,
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950/20",
    },
    {
      title: "Completed",
      value: String(completed.length),
      sub: "Fully paid off",
      icon: CheckCircle,
      color: "text-emerald-500",
      bgColor: "bg-emerald-50 dark:bg-emerald-950/20",
    },
    {
      title: "Capital Deployed",
      value: formatPKR(capitalDeployed),
      sub: "Active purchases",
      note: "Excludes completed",
      icon: Wallet,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-950/30",
    },
    {
      title: "Available Pool",
      value: formatPKR(availablePool),
      sub: "Ready to deploy",
      icon: TrendingUp,
      color: "text-blue-400",
      bgColor: "bg-blue-50 dark:bg-blue-950/10",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Row 1 — Operational */}
      <div>
        <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mb-2">
          Operational
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {row1.map(c => <StatCard key={c.title} {...c} />)}
        </div>
      </div>

      {/* Row 2 — Financial Health */}
      <div>
        <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mb-2">
          Financial Health
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">

          {/* Outstanding Receivables */}
          <StatCard
            title="Outstanding Receivables"
            value={formatPKR(outstandingReceivables)}
            sub="Future incoming cash"
            note="Not yet collected"
            icon={AlertCircle}
            color="text-orange-500"
            bgColor="bg-orange-50 dark:bg-orange-950/20"
          />

          {/* Total Expected Profit */}
          <StatCard
            title="Expected Profit"
            value={formatPKR(totalExpectedProfit)}
            sub={`Inv: ${formatPKR(totalInvestorProfit)}`}
            note="When all EMIs complete"
            icon={BarChart3}
            color="text-emerald-500"
            bgColor="bg-emerald-50 dark:bg-emerald-950/20"
          />

          {/* Realized Profit — special card */}
          <RealizedProfitCard />

          {/* Platform Profit — special card */}
          <PlatformProfitCard />

          {/* Collection Rate */}
          <Card className="card-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="inline-flex p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/20">
                  <Percent className="h-4 w-4 text-amber-500" />
                </div>
              </div>
              <p className="text-xl font-bold text-amber-500">{collectionRate}%</p>
              <p className="text-xs text-muted-foreground mt-1 font-medium">Collection Rate</p>
              <div className="mt-1.5">
                <div className="w-full bg-muted rounded-full h-1.5">
                  <div
                    className="bg-amber-500 h-1.5 rounded-full transition-all"
                    style={{ width: `${Math.min(parseFloat(collectionRate), 100)}%` }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {totalPaid} of {totalScheduled} installments paid
                </p>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
};