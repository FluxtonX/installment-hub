// import { useState } from "react";
// import { Users, CreditCard, IndianRupee, Wallet, PieChart, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import {
//   getInvestors, getPurchases, getTotalInvestmentPool, getAvailablePool,
//   getTotalProfit, getTotalInvestorProfit, getTotalPlatformProfit, formatPKR,
//   getMonthlyProfits, formatMonth, getPaidInstallmentProfitByMonth, getPaidInstallmentProfits,
// } from "@/lib/localStorage";

// const Overview = () => {
//   const now = new Date();
//   const [selectedMonth, setSelectedMonth] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);

//   const investors = getInvestors();
//   const purchases = getPurchases();
//   const totalPool = getTotalInvestmentPool();
//   const availablePool = getAvailablePool();
//   const totalProfit = getTotalProfit();
//   const investorProfit = getTotalInvestorProfit();
//   const platformProfit = getTotalPlatformProfit();
//   const activePurchases = purchases.filter(p => p.status === "active");
//   const completedPurchases = purchases.filter(p => p.status === "completed");
//   const activeInvestors = investors.filter(i => i.status === "active");
//   const totalRevenue = purchases.reduce((sum, p) => sum + p.advancePayment + p.monthlyInstallment * p.paidInstallments, 0);

//   // Paid installment profits
//   const currentMonthPaidProfit = getPaidInstallmentProfitByMonth(selectedMonth);
//   const paidInstallmentProfits = getPaidInstallmentProfits(6);

//   const changeMonth = (dir: number) => {
//     const [y, m] = selectedMonth.split('-').map(Number);
//     const d = new Date(y, m - 1 + dir, 1);
//     setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
//   };

//   const stats = [
//     { title: "Total Investors", value: String(investors.length), sub: `${activeInvestors.length} active`, icon: Users, color: "text-primary" },
//     { title: "Total Invested", value: formatPKR(totalPool), sub: `Available: ${formatPKR(availablePool)}`, icon: Wallet, color: "text-emerald-500" },
//     { title: "EMI Purchases", value: String(purchases.length), sub: `${activePurchases.length} active, ${completedPurchases.length} completed`, icon: CreditCard, color: "text-amber-500" },
//     { title: "Monthly Profit", value: formatPKR(currentMonthPaidProfit.totalProfit), sub: `${formatMonth(selectedMonth)} • ${currentMonthPaidProfit.purchaseCount} paid`, icon: Calendar, color: "text-rose-500" },
//     { title: "Revenue Collected", value: formatPKR(totalRevenue), sub: "Advances + installments", icon: IndianRupee, color: "text-violet-500" },
//   ];

//   const profitStats = [
//     { title: "Total Profit (Future)", value: formatPKR(totalProfit), color: "text-foreground", note: "When all EMIs complete" },
//     { title: "Investor Share (Future)", value: formatPKR(investorProfit), color: "text-emerald-500", note: "Projected total" },
//     { title: "Platform Share (Future)", value: formatPKR(platformProfit), color: "text-amber-500", note: "Projected total" },
//   ];

//   const recentPurchases = [...purchases].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
//   const totalExpectedInstallments = purchases.reduce((s, p) => s + p.installmentMonths, 0);
//   const totalPaidInstallments = purchases.reduce((s, p) => s + p.paidInstallments, 0);
//   const collectionRate = totalExpectedInstallments > 0 ? Math.round((totalPaidInstallments / totalExpectedInstallments) * 100) : 0;
//   const completionRate = purchases.length > 0 ? Math.round((completedPurchases.length / purchases.length) * 100) : 0;

//   return (
//     <div className="space-y-6">
//       <div>
//         <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
//         <p className="text-muted-foreground text-sm">Welcome back, Admin</p>
//       </div>

//       {/* Top Stats */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
//         {stats.map((stat) => (
//           <Card key={stat.title} className="card-shadow">
//             <CardContent className="p-5">
//               <div className="flex items-center justify-between mb-3">
//                 <stat.icon className={`h-5 w-5 ${stat.color}`} />
//               </div>
//               <p className="text-2xl font-bold text-foreground">{stat.value}</p>
//               <p className="text-xs text-muted-foreground mt-1">{stat.title}</p>
//               <p className="text-[10px] text-muted-foreground">{stat.sub}</p>
//             </CardContent>
//           </Card>
//         ))}
//       </div>

//       {/* Projected Profit Breakdown */}
//       <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//         {profitStats.map((ps) => (
//           <Card key={ps.title} className="card-shadow">
//             <CardContent className="p-5 text-center">
//               <PieChart className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
//               <p className={`text-2xl font-bold ${ps.color}`}>{ps.value}</p>
//               <p className="text-xs text-muted-foreground mt-1">{ps.title}</p>
//               <p className="text-[10px] text-muted-foreground opacity-60">{ps.note}</p>
//             </CardContent>
//           </Card>
//         ))}
//       </div>

//       {/* Monthly Paid Profit with filter */}
//       <Card className="card-shadow">
//         <CardHeader>
//           <div className="flex items-center justify-between">
//             <CardTitle className="text-lg">Monthly Profit (Paid Installments)</CardTitle>
//             <div className="flex items-center gap-2">
//               <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => changeMonth(-1)}>
//                 <ChevronLeft className="h-4 w-4" />
//               </Button>
//               <span className="text-sm font-medium min-w-[90px] text-center">{formatMonth(selectedMonth)}</span>
//               <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => changeMonth(1)}>
//                 <ChevronRight className="h-4 w-4" />
//               </Button>
//             </div>
//           </div>
//         </CardHeader>
//         <CardContent>
//           {/* Selected month detail */}
//           <div className="grid grid-cols-3 gap-3 mb-4">
//             <div className="bg-muted/50 rounded-lg p-3 text-center">
//               <p className="text-lg font-bold text-foreground">{formatPKR(currentMonthPaidProfit.totalProfit)}</p>
//               <p className="text-[10px] text-muted-foreground">Total Profit</p>
//             </div>
//             <div className="bg-muted/50 rounded-lg p-3 text-center">
//               <p className="text-lg font-bold text-emerald-500">{formatPKR(currentMonthPaidProfit.investorProfit)}</p>
//               <p className="text-[10px] text-muted-foreground">Investor Share</p>
//             </div>
//             <div className="bg-muted/50 rounded-lg p-3 text-center">
//               <p className="text-lg font-bold text-amber-500">{formatPKR(currentMonthPaidProfit.platformProfit)}</p>
//               <p className="text-[10px] text-muted-foreground">Platform Share</p>
//             </div>
//           </div>
//           <p className="text-xs text-muted-foreground mb-3 font-medium">Last 6 Months History</p>
//           {paidInstallmentProfits.filter(m => m.purchaseCount > 0).length === 0 ? (
//             <p className="text-sm text-muted-foreground text-center py-4">No paid installments recorded yet</p>
//           ) : (
//             <div className="space-y-2">
//               {paidInstallmentProfits.filter(m => m.purchaseCount > 0).map((mp) => (
//                 <div key={mp.month} className={`flex items-center justify-between p-3 rounded-lg ${mp.month === selectedMonth ? 'bg-primary/10 border border-primary/20' : 'bg-muted/30'}`}>
//                   <div>
//                     <p className="text-sm font-semibold text-foreground">{formatMonth(mp.month)}</p>
//                     <p className="text-xs text-muted-foreground">{mp.purchaseCount} installments paid</p>
//                   </div>
//                   <div className="text-right space-y-1">
//                     <p className="text-sm font-bold text-foreground">{formatPKR(mp.totalProfit)}</p>
//                     <div className="flex gap-2 justify-end">
//                       <Badge variant="outline" className="text-[10px] px-1.5 py-0">
//                         <span className="text-emerald-500">Inv: {formatPKR(mp.investorProfit)}</span>
//                       </Badge>
//                       <Badge variant="outline" className="text-[10px] px-1.5 py-0">
//                         <span className="text-amber-500">Plat: {formatPKR(mp.platformProfit)}</span>
//                       </Badge>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </CardContent>
//       </Card>

//       {/* Recent Purchases + Quick Stats */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         <Card className="card-shadow">
//           <CardHeader>
//             <CardTitle className="text-lg">Recent Purchases</CardTitle>
//           </CardHeader>
//           <CardContent>
//             {recentPurchases.length === 0 ? (
//               <p className="text-sm text-muted-foreground text-center py-8">No purchases yet</p>
//             ) : (
//               <div className="space-y-4">
//                 {recentPurchases.map((p) => (
//                   <div key={p.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
//                     <div>
//                       <p className="text-sm font-medium text-foreground">{p.customerName}</p>
//                       <p className="text-xs text-muted-foreground">{p.itemName} • {p.date}</p>
//                     </div>
//                     <div className="text-right">
//                       <p className="text-sm font-semibold text-foreground">{formatPKR(p.sellingPrice)}</p>
//                       <p className="text-xs text-muted-foreground">{p.paidInstallments}/{p.installmentMonths} EMIs</p>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </CardContent>
//         </Card>

//         <Card className="card-shadow">
//           <CardHeader>
//             <CardTitle className="text-lg">Quick Stats</CardTitle>
//           </CardHeader>
//           <CardContent className="space-y-4">
//             <div className="flex justify-between items-center">
//               <span className="text-sm text-muted-foreground">EMI Collection Rate</span>
//               <span className="text-sm font-semibold text-foreground">{collectionRate}%</span>
//             </div>
//             <div className="w-full bg-muted rounded-full h-2">
//               <div className="bg-primary h-2 rounded-full" style={{ width: `${Math.min(collectionRate, 100)}%` }} />
//             </div>
//             <div className="flex justify-between items-center">
//               <span className="text-sm text-muted-foreground">Completion Rate</span>
//               <span className="text-sm font-semibold text-foreground">{completionRate}%</span>
//             </div>
//             <div className="w-full bg-muted rounded-full h-2">
//               <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${Math.min(completionRate, 100)}%` }} />
//             </div>
//             <div className="flex justify-between items-center">
//               <span className="text-sm text-muted-foreground">Pool Utilization</span>
//               <span className="text-sm font-semibold text-foreground">
//                 {totalPool > 0 ? Math.round(((totalPool - availablePool) / totalPool) * 100) : 0}%
//               </span>
//             </div>
//             <div className="w-full bg-muted rounded-full h-2">
//               <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${totalPool > 0 ? Math.min(((totalPool - availablePool) / totalPool) * 100, 100) : 0}%` }} />
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// };

// export default Overview;


import { getPurchases, formatPKR, getTotalInvestmentPool, getAvailablePool } from "@/lib/localStorage";
import { FinancialSummarySection } from "../../features/dashboard/components/FinancialSummarySection";
import { ProfitSection } from "../../features/dashboard/components/ProfitSection";
import { MonthlyHistorySection } from "../../features/dashboard/components/MonthlyHistorySection";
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