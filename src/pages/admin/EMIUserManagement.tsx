

import { useState, useEffect } from "react";
import { Plus, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { getPurchases, getAvailablePool, formatPKR, type EMIPurchase } from "@/lib/localStorage";
import { EMIAddDialog } from "../../features/emi/components/EMIAddDialog";
import { EMIPayDialog } from "../../features/emi/components/EMIPayDialog";
import { EMITable } from "../../features/emi/components/EMITable";
import { getEMIAggregateStats } from "../../features/emi/hooks/useEMICalculations";

type StatusFilter = "all" | "active" | "overdue" | "completed";

const EMIUserManagement = () => {
  const [purchases, setPurchases] = useState<EMIPurchase[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showAdd, setShowAdd] = useState(false);
  const [payingPurchase, setPayingPurchase] = useState<EMIPurchase | null>(null);

  const reload = () => setPurchases(getPurchases());
  useEffect(() => { reload(); }, []);

  const availablePool = getAvailablePool();
  const stats = getEMIAggregateStats(purchases);

  const filtered = purchases
    .filter(p => statusFilter === "all" || p.status === statusFilter)
    .filter(p =>
      p.customerName.toLowerCase().includes(search.toLowerCase()) ||
      p.itemName.toLowerCase().includes(search.toLowerCase()) ||
      ((p as any).customerCnic || "").includes(search) ||
      ((p as any).customerPhone || "").includes(search)
    );

  // Clickable filter stat cards
  const filterCards: { label: string; value: string; color: string; filter: StatusFilter }[] = [
    { label: "Total Purchases", value: String(stats.totalPurchases), color: "text-foreground", filter: "all" },
    { label: "Active EMIs", value: String(stats.activePurchases), color: "text-emerald-500", filter: "active" },
    { label: "Overdue", value: String(stats.overduePurchases), color: "text-destructive", filter: "overdue" },
    { label: "Completed", value: String(stats.completedPurchases), color: "text-primary", filter: "completed" },
  ];

  // Important financial stat cards (not filterable)
  const financialCards = [
    { label: "Available Pool", value: formatPKR(availablePool), color: "text-amber-500", border: "" },
    { label: "Total Receivables", value: formatPKR(stats.totalOutstanding), color: "text-rose-500", border: "" },
    { label: "Total Collected", value: formatPKR(stats.totalCollected), color: "text-emerald-500", border: "" },
    { label: "Total Overdue", value: formatPKR(stats.totalOverdueAmount), color: "text-destructive", border: stats.totalOverdueAmount > 0 ? "border-destructive/30 bg-destructive/5" : "" },
    { label: "Expected Profit", value: formatPKR(stats.totalExpectedProfit), color: "text-violet-500", border: "" },
    { label: "Realized Profit", value: formatPKR(stats.totalRealizedProfit), color: "text-emerald-600", border: "" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">EMI / Installment Users</h1>
          <p className="text-muted-foreground text-sm">Manage installment purchases and track payments</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="mr-2 h-4 w-4" />Add Purchase
        </Button>
      </div>

      {/* Clickable filter cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {filterCards.map(s => (
          <Card
            key={s.label}
            className={`card-shadow cursor-pointer transition-all ${statusFilter === s.filter ? "ring-2 ring-primary" : ""}`}
            onClick={() => setStatusFilter(statusFilter === s.filter ? "all" : s.filter)}
          >
            <CardContent className="p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Important financial stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {financialCards.map(s => (
          <Card key={s.label} className={`card-shadow ${s.border}`}>
            <CardContent className="p-4 text-center">
              <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card className="card-shadow">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle className="text-lg">All Purchases</CardTitle>
            {statusFilter !== "all" && (
              <Badge variant="secondary" className="capitalize">
                {statusFilter}
                <button onClick={() => setStatusFilter("all")} className="ml-1 opacity-60 hover:opacity-100">×</button>
              </Badge>
            )}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search name, CNIC, phone..."
              className="pl-9 w-64"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="mx-auto h-10 w-10 mb-3 opacity-40" />
              <p className="font-medium">
                {search || statusFilter !== "all" ? "No matching purchases" : "No purchases yet"}
              </p>
              <p className="text-sm">
                {!search && statusFilter === "all"
                  ? 'Click "Add Purchase" to get started'
                  : "Try adjusting your filters"}
              </p>
            </div>
          ) : (
            <EMITable purchases={filtered} onPay={setPayingPurchase} onReload={reload} />
          )}
        </CardContent>
      </Card>

      <EMIAddDialog open={showAdd} onClose={() => setShowAdd(false)} onSuccess={reload} />
      <EMIPayDialog
        purchase={payingPurchase}
        open={!!payingPurchase}
        onClose={() => setPayingPurchase(null)}
        onSuccess={reload}
      />
    </div>
  );
};

export default EMIUserManagement;