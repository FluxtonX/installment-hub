import { getPurchases, formatPKR } from "@/lib/localStorage";
import { FinancialSummarySection } from "./components/FinancialSummarySection";
import { ProfitSection } from "./components/ProfitSection";
import { MonthlyHistorySection } from "./components/MonthlyHistorySection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const Overview = () => {
  const purchases = getPurchases();
  const recentPurchases = [...purchases].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const totalExpected = purchases.reduce((s, p) => s + p.installmentMonths, 0);
  const totalPaid = purchases.reduce((s, p) => s + p.paidInstallments, 0);
  const completed = purchases.filter(p => p.status === "completed").length;
  const collectionRate = totalExpected > 0 ? Math.round((totalPaid / totalExpected) * 100) : 0;
  const completionRate = purchases.length > 0 ? Math.round((completed / purchases.length) * 100) : 0;
  const { getTotalInvestmentPool, getAvailablePool } = require("@/lib/localStorage");
  const totalPool = getTotalInvestmentPool();
  const availablePool = getAvailablePool();
  const poolUtilization = totalPool > 0 ? Math.round(((totalPool - availablePool) / totalPool) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
        <p className="text-muted-foreground text-sm">Welcome back, Admin</p>
      </div>

      <FinancialSummarySection />
      <ProfitSection />
      <MonthlyHistorySection />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Purchases */}
        <Card className="card-shadow">
          <CardHeader><CardTitle className="text-lg">Recent Purchases</CardTitle></CardHeader>
          <CardContent>
            {recentPurchases.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No purchases yet</p>
            ) : (
              <div className="space-y-3">
                {recentPurchases.map(p => (
                  <div key={p.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium">{p.customerName}</p>
                      <p className="text-xs text-muted-foreground">{p.itemName} • {p.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{formatPKR(p.sellingPrice)}</p>
                      <p className="text-xs text-muted-foreground">{p.paidInstallments}/{p.installmentMonths} EMIs</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="card-shadow">
          <CardHeader><CardTitle className="text-lg">Quick Stats</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "EMI Collection Rate", value: `${collectionRate}%`, color: "bg-primary" },
              { label: "Completion Rate", value: `${completionRate}%`, color: "bg-emerald-500" },
              { label: "Pool Utilization", value: `${poolUtilization}%`, color: "bg-amber-500" },
            ].map(s => (
              <div key={s.label}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-muted-foreground">{s.label}</span>
                  <span className="text-sm font-semibold">{s.value}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className={`${s.color} h-2 rounded-full`} style={{ width: `${Math.min(parseInt(s.value), 100)}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Overview;