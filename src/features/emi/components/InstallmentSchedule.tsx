// src/features/emi/components/InstallmentSchedule.tsx

import { Badge } from "@/components/ui/badge";
import { type EMIPurchase, formatPKR } from "@/lib/localStorage";
import { getNextInstallmentAmount } from "../hooks/useEMICalculations";

interface Props {
  purchase: EMIPurchase;
}

type InstallmentStatus = "paid" | "partial" | "overdue" | "upcoming" | "future";

interface ScheduleRow {
  number: number;
  expectedDate: string;
  amount: number;
  status: InstallmentStatus;
  paidAmount?: number;
  receiptDate?: string;
}

const statusConfig: Record<
  InstallmentStatus,
  { label: string; class: string }
> = {
  paid: {
    label: "Paid",
    class: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30",
  },
  partial: {
    label: "Partial",
    class: "bg-amber-100 text-amber-700 dark:bg-amber-950/30",
  },
  overdue: {
    label: "Overdue",
    class: "bg-red-100 text-red-700 dark:bg-red-950/30",
  },
  upcoming: {
    label: "Due Next",
    class: "bg-blue-100 text-blue-700 dark:bg-blue-950/30",
  },
  future: {
    label: "Pending",
    class: "bg-muted text-muted-foreground",
  },
};

export const InstallmentSchedule = ({ purchase: p }: Props) => {
  const { nextAmount, overdueCarried } = getNextInstallmentAmount(p);

  // Build schedule rows for every installment
  const rows: ScheduleRow[] = [];
  const startDate = new Date(p.date);

  const fullReceipts = (p.installmentReceipts || []).filter(
    (r) => r.type === "full"
  );
  const partialReceipts = (p.installmentReceipts || []).filter(
    (r) => r.type === "custom"
  );

  for (let i = 1; i <= p.installmentMonths; i++) {
    const expectedDate = new Date(
      startDate.getFullYear(),
      startDate.getMonth() + i,
      startDate.getDate()
    );
    const dateStr = expectedDate.toISOString().split("T")[0];

    let status: InstallmentStatus = "future";
    let paidAmount: number | undefined;
    let receiptDate: string | undefined;

    if (i <= p.paidInstallments) {
      // Fully paid installment
      const receipt = fullReceipts[i - 1];
      status = "paid";
      paidAmount = receipt?.amount || p.monthlyInstallment;
      receiptDate = receipt?.date;
    } else if (i === p.paidInstallments + 1) {
      // Next due installment
      if (overdueCarried > 0) {
        status = "overdue";
      } else if (p.status === "active") {
        status = "upcoming";
      }

      // Check if there's a partial payment for this slot
      const lastPartial = partialReceipts[partialReceipts.length - 1];
      if (lastPartial) {
        status = "partial";
        paidAmount = lastPartial.amount;
        receiptDate = lastPartial.date;
      }
    }

    rows.push({
      number: i,
      expectedDate: dateStr,
      amount: p.monthlyInstallment,
      status,
      paidAmount,
      receiptDate,
    });
  }

  const paidCount = rows.filter((r) => r.status === "paid").length;
  const overdueCount = rows.filter(
    (r) => r.status === "overdue" || r.status === "partial"
  ).length;

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Installment Schedule
        </p>
        <div className="flex gap-1.5 flex-wrap justify-end">
          <Badge variant="outline" className="text-[10px] text-emerald-600">
            {paidCount} paid
          </Badge>
          {overdueCount > 0 && (
            <Badge variant="outline" className="text-[10px] text-red-600">
              {overdueCount} overdue
            </Badge>
          )}
          {overdueCarried > 0 && (
            <Badge variant="destructive" className="text-[10px]">
              Due: {formatPKR(overdueCarried)}
            </Badge>
          )}
        </div>
      </div>

      {/* Next payment highlight */}
      {p.status !== "completed" && (
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-2.5">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-muted-foreground">Next Payment Due</p>
              <p className="text-sm font-bold text-primary">
                {formatPKR(nextAmount)}
              </p>
            </div>
            {overdueCarried > 0 && (
              <div className="text-right">
                <p className="text-xs text-destructive font-medium">
                  Includes overdue
                </p>
                <p className="text-xs text-muted-foreground">
                  Base: {formatPKR(p.monthlyInstallment)} + Overdue:{" "}
                  {formatPKR(overdueCarried)}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Schedule rows */}
      <div className="space-y-1.5 max-h-56 overflow-y-auto">
        {rows.map((row) => (
          <div
            key={row.number}
            className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm ${statusConfig[row.status].class}`}
          >
            {/* Left: number + date */}
            <div className="flex items-center gap-3">
              <span className="font-bold text-xs w-6 shrink-0">
                #{row.number}
              </span>
              <div>
                <p className="font-medium text-xs">{row.expectedDate}</p>
                {row.receiptDate && row.receiptDate !== row.expectedDate && (
                  <p className="text-[10px] opacity-70">
                    Paid: {row.receiptDate}
                  </p>
                )}
              </div>
            </div>

            {/* Right: amount + badge */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="text-right">
                {row.status === "paid" || row.status === "partial" ? (
                  <>
                    <p className="font-bold text-xs">
                      {formatPKR(row.paidAmount || row.amount)}
                    </p>
                    {row.status === "partial" && (
                      <p className="text-[10px] opacity-70">
                        of {formatPKR(row.amount)}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="font-medium text-xs">
                    {formatPKR(row.amount)}
                  </p>
                )}
              </div>
              <Badge
                className={`text-[9px] px-1.5 py-0 border-0 ${statusConfig[row.status].class}`}
              >
                {statusConfig[row.status].label}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};