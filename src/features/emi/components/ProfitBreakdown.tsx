// src/features/emi/components/ProfitBreakdown.tsx

import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  type EMIPurchase,
  formatPKR,
  getInvestorProfitForPurchase,
  getInvestors,
} from "@/lib/localStorage";

interface Props {
  purchase: EMIPurchase;
  showRealized?: boolean;
}

export const ProfitBreakdown = ({ purchase: p, showRealized = true }: Props) => {
  const allInvestors = getInvestors();

  // Core profit formula: sellingPrice - (costPrice - advance)
  const totalExpectedProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
  const investorShare = getInvestorProfitForPurchase(p);
  const platformShare = totalExpectedProfit - investorShare;

  // Realized profit from paid installments only
  const profitPerInstallment =
    p.installmentMonths > 0 ? totalExpectedProfit / p.installmentMonths : 0;

  const paidFullInstallments = (p.installmentReceipts || []).filter(
    (r) => r.type === "full"
  ).length;

  const realizedProfit = Math.round(profitPerInstallment * paidFullInstallments);
  const remainingProfit = totalExpectedProfit - realizedProfit;

  const completionPercent =
    p.installmentMonths > 0
      ? Math.round((p.paidInstallments / p.installmentMonths) * 100)
      : 0;

  const investorName =
    p.investorId === "auto" || !p.investorId
      ? "Auto (All Investors)"
      : allInvestors.find((i) => i.id === p.investorId)?.name || "Unknown";

  type Row =
    | { label: string; value: string; color: string; bold?: boolean }
    | null;

  const rows: Row[] = [
    {
      label: "Cost Price",
      value: formatPKR(p.costPrice),
      color: "text-foreground",
    },
    {
      label: "Advance Payment",
      value: formatPKR(p.advancePayment),
      color: "text-blue-500",
    },
    {
      label: "Base for Markup",
      value: formatPKR(p.costPrice - p.advancePayment),
      color: "text-muted-foreground",
    },
    {
      label: "Selling Price",
      value: formatPKR(p.sellingPrice),
      color: "text-primary",
      bold: true,
    },
    null, // separator
    {
      label: "Total Expected Profit",
      value: formatPKR(totalExpectedProfit),
      color: "text-foreground",
      bold: true,
    },
    {
      label: `Investor Share (${p.investorProfitPercent || 50}%)`,
      value: formatPKR(investorShare),
      color: "text-emerald-500",
    },
    {
      label: `Platform Share (${100 - (p.investorProfitPercent || 50)}%)`,
      value: formatPKR(platformShare),
      color: "text-amber-500",
    },
    ...(showRealized
      ? ([
          null,
          {
            label: "Realized Profit (Paid EMIs)",
            value: formatPKR(realizedProfit),
            color: "text-emerald-600",
            bold: true,
          },
          {
            label: "Remaining Profit",
            value: formatPKR(remainingProfit),
            color: "text-muted-foreground",
          },
          {
            label: "Profit per Installment",
            value: formatPKR(Math.round(profitPerInstallment)),
            color: "text-muted-foreground",
          },
        ] as Row[])
      : []),
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Profit Breakdown
        </p>
        <Badge variant="outline" className="text-[10px]">
          {completionPercent}% complete
        </Badge>
      </div>

      <div className="space-y-1.5">
        {rows.map((row, idx) =>
          row === null ? (
            <Separator key={idx} className="my-1" />
          ) : (
            <div key={idx} className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">{row.label}:</span>
              <span className={`${row.color} ${row.bold ? "font-bold" : "font-medium"}`}>
                {row.value}
              </span>
            </div>
          )
        )}
      </div>

      {/* Summary block */}
      <div className="bg-muted/40 rounded-lg p-2.5 text-xs space-y-1.5">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Assigned Investor:</span>
          <span className="font-medium">{investorName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Installment Completion:</span>
          <span className="font-medium">
            {p.paidInstallments}/{p.installmentMonths} ({completionPercent}%)
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Outstanding Amount:</span>
          <span className="font-medium text-amber-500">
            {formatPKR(p.remainingAmount)}
          </span>
        </div>
      </div>
    </div>
  );
};