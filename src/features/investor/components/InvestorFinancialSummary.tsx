// src/features/investor/components/InvestorFinancialSummary.tsx

import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  type Investor,
  formatPKR,
  getInvestorEarnedProfit,
  getInvestorCapitalDeployed,
  getTransactionsForInvestor,
} from "@/lib/localStorage";
import { ROIIndicator } from "./ROIIndicator";

interface Props {
  investor: Investor;
}

export const InvestorFinancialSummary = ({ investor }: Props) => {
  const transactions = getTransactionsForInvestor(investor.id);

  const earned = getInvestorEarnedProfit(investor.id);
  const deployed = getInvestorCapitalDeployed(investor.id);
  const idle = Math.max(0, investor.amount - deployed);

  const withdrawn = transactions
    .filter((t) => t.type === "withdraw")
    .reduce((s, t) => s + t.amount, 0);

  const reinvested = transactions
    .filter((t) => t.type === "reinvest")
    .reduce((s, t) => s + t.amount, 0);

  // Pending profit = earned but not yet withdrawn or reinvested
  const pendingProfit = Math.max(0, earned - withdrawn - reinvested);

  const roi =
    investor.amount > 0
      ? ((earned / investor.amount) * 100).toFixed(2)
      : "0.00";

  const capitalUtilization =
    investor.amount > 0
      ? Math.min(Math.round((deployed / investor.amount) * 100), 100)
      : 0;

  const metrics = [
    {
      label: "Current Capital",
      value: formatPKR(investor.amount),
      color: "text-foreground",
      bg: "bg-muted/40",
    },
    {
      label: "Capital Deployed",
      value: formatPKR(deployed),
      color: "text-amber-500",
      bg: "bg-amber-50 dark:bg-amber-950/20",
    },
    {
      label: "Idle Capital",
      value: formatPKR(idle),
      color: "text-blue-500",
      bg: "bg-blue-50 dark:bg-blue-950/20",
    },
    {
      label: "Earned Profit",
      value: formatPKR(earned),
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-950/20",
    },
    {
      label: "Withdrawn Profit",
      value: formatPKR(withdrawn),
      color: "text-rose-500",
      bg: "bg-rose-50 dark:bg-rose-950/20",
    },
    {
      label: "Reinvested Profit",
      value: formatPKR(reinvested),
      color: "text-violet-500",
      bg: "bg-violet-50 dark:bg-violet-950/20",
    },
    {
      label: "Pending Profit",
      value: formatPKR(pendingProfit),
      color: "text-orange-500",
      bg: "bg-orange-50 dark:bg-orange-950/20",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Financial Summary
        </p>
        <ROIIndicator capital={investor.amount} profit={earned} />
      </div>

      {/* Metric Cards — 7 metrics + ROI */}
      <div className="grid grid-cols-2 gap-2">
        {metrics.map((m) => (
          <div key={m.label} className={`${m.bg} rounded-lg p-2.5`}>
            <p className={`text-sm font-bold ${m.color}`}>{m.value}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{m.label}</p>
          </div>
        ))}

        {/* ROI spans full width */}
        <div className="col-span-2 bg-primary/5 rounded-lg p-2.5 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-muted-foreground">ROI %</p>
            <p className="text-sm font-bold text-primary">{roi}%</p>
          </div>
          <p className="text-xs text-muted-foreground text-right">
            Earned ÷ Capital × 100
          </p>
        </div>
      </div>

      <Separator />

      {/* Progress Bars */}
      <div className="space-y-2.5">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Capital Utilization</span>
            <span className="font-medium">{capitalUtilization}%</span>
          </div>
          <Progress value={capitalUtilization} className="h-1.5" />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Profit Withdrawn</span>
            <span className="font-medium">
              {earned > 0 ? Math.round((withdrawn / earned) * 100) : 0}%
            </span>
          </div>
          <Progress
            value={earned > 0 ? Math.min((withdrawn / earned) * 100, 100) : 0}
            className="h-1.5"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">ROI Progress</span>
            <span className="font-medium">
              {investor.amount > 0
                ? ((earned / investor.amount) * 100).toFixed(1)
                : 0}
              %
            </span>
          </div>
          <Progress
            value={
              investor.amount > 0
                ? Math.min((earned / investor.amount) * 100, 100)
                : 0
            }
            className="h-1.5"
          />
        </div>
      </div>
    </div>
  );
};