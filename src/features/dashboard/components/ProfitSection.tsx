import { PieChart } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatPKR, getTotalProfit, getTotalInvestorProfit, getTotalPlatformProfit, getPurchases, getInvestors } from "@/lib/localStorage";

export const ProfitSection = () => {
  const purchases = getPurchases();

  // Realized profit from paid installments
  const realizedProfit = purchases.reduce((sum, p) => {
    const profitPerInstallment = (p.sellingPrice - (p.costPrice - p.advancePayment)) / p.installmentMonths;
    const paidCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
    return sum + profitPerInstallment * paidCount;
  }, 0);

  // Investor profit payable (earned but not withdrawn)
  const totalInvestorEarned = getTotalInvestorProfit();

  const totalExpected = getTotalProfit();
  const investorFuture = getTotalInvestorProfit();
  const platformFuture = getTotalPlatformProfit();

  const cards = [
    { label: "Total Expected Profit", value: formatPKR(totalExpected), note: "When all EMIs complete", color: "text-foreground" },
    { label: "Realized Profit", value: formatPKR(Math.round(realizedProfit)), note: "From paid installments", color: "text-emerald-500" },
    { label: "Investor Share (Future)", value: formatPKR(investorFuture), note: "Projected total", color: "text-blue-500" },
    { label: "Platform Share (Future)", value: formatPKR(platformFuture), note: "Projected total", color: "text-amber-500" },
  ];

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Profit Overview</p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map(c => (
          <Card key={c.label} className="card-shadow">
            <CardContent className="p-4 text-center">
              <PieChart className="h-4 w-4 mx-auto mb-2 text-muted-foreground" />
              <p className={`text-xl font-bold ${c.color}`}>{c.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{c.label}</p>
              <p className="text-[10px] text-muted-foreground opacity-60">{c.note}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};