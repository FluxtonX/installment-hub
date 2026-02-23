// src/pages/admin/PlatformManagement.tsx

import { useState, useCallback } from "react";
import { Plus, Receipt, Wallet, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlatformStatCards } from "@/features/platform/components/PlatformStatCards";
import { ExpensesList } from "@/features/platform/components/ExpensesList";
import { CapitalHistory } from "@/features/platform/components/CapitalHistory";
import { WithdrawalHistory } from "@/features/platform/components/WithdrawalHistory";
import { ExpenseCategoryBreakdown } from "@/features/platform/components/ExpenseCategoryBreakdown";
import { AddCapitalDialog } from "@/features/platform/components/AddCapitalDialog";
import { AddExpenseDialog } from "@/features/platform/components/AddExpenseDialog";
import { WithdrawProfitDialog } from "@/features/platform/components/WithdrawProfitDialog";

const PlatformManagement = () => {
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick(t => t + 1), []);

  const [showCapital, setShowCapital] = useState(false);
  const [showExpense, setShowExpense] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Platform Management</h1>
          <p className="text-muted-foreground text-sm">
            Track platform capital, expenses, and profit withdrawals
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={() => setShowExpense(true)}>
            <Receipt className="mr-2 h-4 w-4" />
            Add Expense
          </Button>
          <Button variant="outline" onClick={() => setShowWithdraw(true)}>
            <Wallet className="mr-2 h-4 w-4" />
            Withdraw Profit
          </Button>
          <Button onClick={() => setShowCapital(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Capital
          </Button>
        </div>
      </div>

      {/* Stats — re-renders when tick changes */}
      <div key={tick}>
        <PlatformStatCards />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="expenses">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="expenses" className="flex items-center gap-1.5">
            <Receipt className="h-3.5 w-3.5" />
            Expenses
          </TabsTrigger>
          <TabsTrigger value="capital" className="flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5" />
            Capital History
          </TabsTrigger>
          <TabsTrigger value="withdrawals" className="flex items-center gap-1.5">
            <Wallet className="h-3.5 w-3.5" />
            Withdrawals
          </TabsTrigger>
        </TabsList>

        <TabsContent value="expenses" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <ExpensesList onReload={reload} />
            </div>
            <div>
              <ExpenseCategoryBreakdown key={tick} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="capital" className="mt-4">
          <CapitalHistory onReload={reload} />
        </TabsContent>

        <TabsContent value="withdrawals" className="mt-4">
          <WithdrawalHistory onReload={reload} />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <AddCapitalDialog
        open={showCapital}
        onClose={() => setShowCapital(false)}
        onSuccess={reload}
      />
      <AddExpenseDialog
        open={showExpense}
        onClose={() => setShowExpense(false)}
        onSuccess={reload}
      />
      <WithdrawProfitDialog
        open={showWithdraw}
        onClose={() => setShowWithdraw(false)}
        onSuccess={reload}
      />
    </div>
  );
};

export default PlatformManagement;