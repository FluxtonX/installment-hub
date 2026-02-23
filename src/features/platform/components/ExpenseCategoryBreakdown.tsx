// src/features/platform/components/ExpenseCategoryBreakdown.tsx

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getPlatformExpenses, getTotalPlatformExpenses, formatPKR,
} from "@/lib/localStorage";

const CATEGORY_LABELS: Record<string, string> = {
  office_rent: "Office Rent",
  utilities: "Utilities",
  salaries: "Salaries",
  marketing: "Marketing",
  maintenance: "Maintenance",
  other: "Other",
};

const CATEGORY_COLORS: Record<string, string> = {
  office_rent: "bg-blue-500",
  utilities: "bg-amber-500",
  salaries: "bg-violet-500",
  marketing: "bg-emerald-500",
  maintenance: "bg-orange-500",
  other: "bg-muted-foreground",
};

const CATEGORY_TEXT: Record<string, string> = {
  office_rent: "text-blue-600",
  utilities: "text-amber-600",
  salaries: "text-violet-600",
  marketing: "text-emerald-600",
  maintenance: "text-orange-600",
  other: "text-muted-foreground",
};

export const ExpenseCategoryBreakdown = () => {
  const expenses = getPlatformExpenses();
  const total = getTotalPlatformExpenses();

  // Group by category
  const byCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const sorted = Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a);

  if (sorted.length === 0) {
    return (
      <Card className="card-shadow">
        <CardHeader><CardTitle className="text-lg">Expense Breakdown</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">No expenses yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-shadow">
      <CardHeader>
        <CardTitle className="text-lg">Expense Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {sorted.map(([cat, amt]) => {
          const pct = total > 0 ? Math.round((amt / total) * 100) : 0;
          return (
            <div key={cat}>
              <div className="flex justify-between items-center mb-1">
                <span className={`text-sm font-medium ${CATEGORY_TEXT[cat]}`}>
                  {CATEGORY_LABELS[cat] || cat}
                </span>
                <div className="text-right">
                  <span className="text-sm font-bold">{formatPKR(amt)}</span>
                  <span className="text-xs text-muted-foreground ml-2">{pct}%</span>
                </div>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className={`${CATEGORY_COLORS[cat]} h-2 rounded-full transition-all`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
            </div>
          );
        })}

        <div className="border-t pt-3 flex justify-between items-center">
          <span className="text-sm font-semibold text-muted-foreground">Total</span>
          <span className="font-bold text-rose-500">{formatPKR(total)}</span>
        </div>
      </CardContent>
    </Card>
  );
};