import { Users, CreditCard, TrendingUp, IndianRupee, ArrowUpRight, ArrowDownRight, Wallet, PieChart, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getInvestors, getPurchases, getTotalInvestmentPool, getAvailablePool,
  getTotalProfit, getTotalInvestorProfit, getTotalPlatformProfit, formatPKR,
  getMonthlyProfits, getCurrentMonthProfit, formatMonth,
} from "@/lib/localStorage";

const Overview = () => {
  const investors = getInvestors();
  const purchases = getPurchases();
  const totalPool = getTotalInvestmentPool();
  const availablePool = getAvailablePool();
  const totalProfit = getTotalProfit();
  const investorProfit = getTotalInvestorProfit();
  const platformProfit = getTotalPlatformProfit();
  const activePurchases = purchases.filter(p => p.status === "active");
  const completedPurchases = purchases.filter(p => p.status === "completed");
  const activeInvestors = investors.filter(i => i.status === "active");
  const totalRevenue = purchases.reduce((sum, p) => sum + p.advancePayment + p.monthlyInstallment * p.paidInstallments, 0);

  // Monthly profits
  const monthlyProfits = getMonthlyProfits(6); // Last 6 months
  const currentMonthProfit = getCurrentMonthProfit();

 const stats = [
    { title: "Total Investors", value: String(investors.length), sub: `${activeInvestors.length} active`, icon: Users, color: "text-primary" },
    { title: "Total Invested", value: formatPKR(totalPool), sub: `Available: ${formatPKR(availablePool)}`, icon: Wallet, color: "text-emerald-500" },
    { title: "EMI Purchases", value: String(purchases.length), sub: `${activePurchases.length} active, ${completedPurchases.length} completed`, icon: CreditCard, color: "text-amber-500" },
    { title: "This Month's Profit", value: formatPKR(currentMonthProfit.totalProfit), sub: `${currentMonthProfit.purchaseCount} purchases`, icon: Calendar, color: "text-rose-500" },
    { title: "Revenue Collected", value: formatPKR(totalRevenue), sub: "Advances + installments", icon: IndianRupee, color: "text-violet-500" },
  ];

  const profitStats = [
    { title: "Total Profit", value: formatPKR(totalProfit), color: "text-foreground" },
    { title: "Investor Share", value: formatPKR(investorProfit), color: "text-emerald-500" },
    { title: "Platform Share", value: formatPKR(platformProfit), color: "text-amber-500" },
  ];

  // Recent purchases as activity
  const recentPurchases = [...purchases].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  // Collection rate
  const totalExpectedInstallments = purchases.reduce((s, p) => s + p.installmentMonths, 0);
  const totalPaidInstallments = purchases.reduce((s, p) => s + p.paidInstallments, 0);
  const collectionRate = totalExpectedInstallments > 0 ? Math.round((totalPaidInstallments / totalExpectedInstallments) * 100) : 0;
  const completionRate = purchases.length > 0 ? Math.round((completedPurchases.length / purchases.length) * 100) : 0;

 return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
        <p className="text-muted-foreground text-sm">Welcome back, Admin</p>
      </div>

      {/* Top Stats - 5 cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="card-shadow">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.title}</p>
              <p className="text-[10px] text-muted-foreground">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Profit Breakdown - 3 cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {profitStats.map((ps) => (
          <Card key={ps.title} className="card-shadow">
            <CardContent className="p-5 text-center">
              <PieChart className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
              <p className={`text-2xl font-bold ${ps.color}`}>{ps.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{ps.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Monthly Profit Breakdown */}
      <Card className="card-shadow">
        <CardHeader>
          <CardTitle className="text-lg">Monthly Profit Breakdown (Last 6 Months)</CardTitle>
        </CardHeader>
        <CardContent>
          {monthlyProfits.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No profit data yet</p>
          ) : (
            <div className="space-y-3">
              {monthlyProfits.map((mp) => (
                <div key={mp.month} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{formatMonth(mp.month)}</p>
                    <p className="text-xs text-muted-foreground">{mp.purchaseCount} purchases</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-sm font-bold text-foreground">{formatPKR(mp.totalProfit)}</p>
                    <div className="flex gap-2 justify-end">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        <span className="text-emerald-500">Investor: {formatPKR(mp.investorProfit)}</span>
                      </Badge>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        <span className="text-amber-500">Platform: {formatPKR(mp.platformProfit)}</span>
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Purchases + Quick Stats - 2 columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Recent Purchases</CardTitle>
          </CardHeader>
          <CardContent>
            {recentPurchases.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No purchases yet</p>
            ) : (
              <div className="space-y-4">
                {recentPurchases.map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium text-foreground">{p.customerName}</p>
                      <p className="text-xs text-muted-foreground">{p.itemName} • {p.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-foreground">{formatPKR(p.sellingPrice)}</p>
                      <p className="text-xs text-muted-foreground">{p.paidInstallments}/{p.installmentMonths} EMIs</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">EMI Collection Rate</span>
              <span className="text-sm font-semibold text-foreground">{collectionRate}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-primary h-2 rounded-full" style={{ width: `${Math.min(collectionRate, 100)}%` }} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Completion Rate</span>
              <span className="text-sm font-semibold text-foreground">{completionRate}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${Math.min(completionRate, 100)}%` }} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Pool Utilization</span>
              <span className="text-sm font-semibold text-foreground">
                {totalPool > 0 ? Math.round(((totalPool - availablePool) / totalPool) * 100) : 0}%
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${totalPool > 0 ? Math.min(((totalPool - availablePool) / totalPool) * 100, 100) : 0}%` }} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Overview;