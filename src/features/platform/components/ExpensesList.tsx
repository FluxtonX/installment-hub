// src/features/platform/components/ExpensesList.tsx

import { useState } from "react";
import { Trash2, Download, Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  getPlatformExpenses, deletePlatformExpense,
  formatPKR, type PlatformExpense,
} from "@/lib/localStorage";
import { toast } from "sonner";

const CATEGORY_LABELS: Record<string, string> = {
  office_rent: "Office Rent",
  utilities: "Utilities",
  salaries: "Salaries",
  marketing: "Marketing",
  maintenance: "Maintenance",
  other: "Other",
};

const CATEGORY_COLORS: Record<string, string> = {
  office_rent: "bg-blue-100 text-blue-700",
  utilities: "bg-amber-100 text-amber-700",
  salaries: "bg-violet-100 text-violet-700",
  marketing: "bg-emerald-100 text-emerald-700",
  maintenance: "bg-orange-100 text-orange-700",
  other: "bg-muted text-muted-foreground",
};

interface Props {
  onReload: () => void;
}

export const ExpensesList = ({ onReload }: Props) => {
  const [search, setSearch] = useState("");
  const expenses = getPlatformExpenses()
    .sort((a, b) => b.date.localeCompare(a.date));

  const filtered = expenses.filter(e =>
    e.description.toLowerCase().includes(search.toLowerCase()) ||
    CATEGORY_LABELS[e.category].toLowerCase().includes(search.toLowerCase())
  );

  const totalShown = filtered.reduce((s, e) => s + e.amount, 0);

  const handleDelete = (e: PlatformExpense) => {
    if (!confirm(`Delete expense "${e.description}"?`)) return;
    deletePlatformExpense(e.id);
    toast.success("Expense deleted");
    onReload();
  };

  return (
    <Card className="card-shadow">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <CardTitle className="text-lg">Expenses</CardTitle>
          <Badge variant="secondary">{formatPKR(totalShown)} total</Badge>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search..." className="pl-9 w-52"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <Receipt className="mx-auto h-8 w-8 mb-2 opacity-40" />
            <p className="text-sm">{search ? "No matching expenses" : "No expenses recorded yet"}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Receipt</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(e => (
                  <TableRow key={e.id}>
                    <TableCell className="text-sm text-muted-foreground">{e.date}</TableCell>
                    <TableCell>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_COLORS[e.category]}`}>
                        {CATEGORY_LABELS[e.category]}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm font-medium">{e.description}</TableCell>
                    <TableCell className="font-semibold text-rose-500">{formatPKR(e.amount)}</TableCell>
                    <TableCell>
                      {e.receipt ? (
                        <a href={e.receipt}
                          download={`expense-${e.date}-${e.category}.${e.receipt.startsWith("data:image") ? "png" : "pdf"}`}>
                          <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                            <Download className="h-3 w-3" />
                            Receipt
                          </Button>
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(e)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};