import { Users, CreditCard, TrendingUp, IndianRupee, ArrowUpRight, ArrowDownRight, Wallet, PieChart } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getInvestors, getPurchases, getTotalInvestmentPool, getAvailablePool,
  getTotalProfit, getTotalInvestorProfit, getTotalPlatformProfit, formatPKR,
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

  const stats = [
    { title: "Total Investors", value: String(investors.length), sub: `${activeInvestors.length} active`, icon: Users, color: "text-primary" },
    { title: "Total Invested", value: formatPKR(totalPool), sub: `Available: ${formatPKR(availablePool)}`, icon: Wallet, color: "text-emerald-500" },
    { title: "EMI Purchases", value: String(purchases.length), sub: `${activePurchases.length} active, ${completedPurchases.length} completed`, icon: CreditCard, color: "text-amber-500" },
    { title: "Revenue Collected", value: formatPKR(totalRevenue), sub: "From advances + installments", icon: IndianRupee, color: "text-rose-500" },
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

      {/* Profit Breakdown */}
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
              <span className="text-sm font-semibold text-foreground">{totalPool > 0 ? Math.round(((totalPool - availablePool) / totalPool) * 100) : 0}%</span>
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
