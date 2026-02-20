import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPKR, formatMonth, getPaidInstallmentProfitByMonth, getPaidInstallmentProfits } from "@/lib/localStorage";

export const MonthlyHistorySection = () => {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  );

  const changeMonth = (dir: number) => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + dir, 1);
    setSelectedMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };

  const currentMonthData = getPaidInstallmentProfitByMonth(selectedMonth);
  const history = getPaidInstallmentProfits(6);

  return (
    <Card className="card-shadow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Monthly Profit (Paid Installments)</CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => changeMonth(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[90px] text-center">{formatMonth(selectedMonth)}</span>
            <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => changeMonth(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { label: "Total Profit", value: formatPKR(currentMonthData.totalProfit), color: "text-foreground" },
            { label: "Investor Share", value: formatPKR(currentMonthData.investorProfit), color: "text-emerald-500" },
            { label: "Platform Share", value: formatPKR(currentMonthData.platformProfit), color: "text-amber-500" },
          ].map(item => (
            <div key={item.label} className="bg-muted/50 rounded-lg p-3 text-center">
              <p className={`text-lg font-bold ${item.color}`}>{item.value}</p>
              <p className="text-[10px] text-muted-foreground">{item.label}</p>
            </div>
          ))}
        </div>

        <p className="text-xs text-muted-foreground mb-3 font-medium">Last 6 Months</p>
        {history.filter(m => m.purchaseCount > 0).length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">No paid installments yet</p>
        ) : (
          <div className="space-y-2">
            {history.filter(m => m.purchaseCount > 0).map(mp => (
              <div key={mp.month} className={`flex items-center justify-between p-3 rounded-lg transition-colors ${mp.month === selectedMonth ? 'bg-primary/10 border border-primary/20' : 'bg-muted/30'}`}>
                <div>
                  <p className="text-sm font-semibold">{formatMonth(mp.month)}</p>
                  <p className="text-xs text-muted-foreground">{mp.purchaseCount} installments paid</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-sm font-bold">{formatPKR(mp.totalProfit)}</p>
                  <div className="flex gap-1 justify-end">
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-emerald-500">Inv: {formatPKR(mp.investorProfit)}</Badge>
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-amber-500">Plt: {formatPKR(mp.platformProfit)}</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};