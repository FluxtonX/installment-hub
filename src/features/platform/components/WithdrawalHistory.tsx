// src/features/platform/components/WithdrawalHistory.tsx

import { Trash2, Download, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  getPlatformWithdrawals, deletePlatformWithdrawal, formatPKR,
} from "@/lib/localStorage";
import { toast } from "sonner";

interface Props {
  onReload: () => void;
}

export const WithdrawalHistory = ({ onReload }: Props) => {
  const withdrawals = getPlatformWithdrawals()
    .sort((a, b) => b.date.localeCompare(a.date));

  const total = withdrawals.reduce((s, w) => s + w.amount, 0);

  const handleDelete = (id: string) => {
    if (!confirm("Remove this withdrawal record?")) return;
    deletePlatformWithdrawal(id);
    toast.success("Withdrawal record removed");
    onReload();
  };

  return (
    <Card className="card-shadow">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <CardTitle className="text-lg">Profit Withdrawals</CardTitle>
          <Badge variant="secondary" className="text-rose-600">
            {formatPKR(total)} total
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {withdrawals.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <Wallet className="mx-auto h-8 w-8 mb-2 opacity-40" />
            <p className="text-sm">No profit withdrawals yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead>Receipt</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {withdrawals.map(w => (
                  <TableRow key={w.id}>
                    <TableCell className="text-sm text-muted-foreground">{w.date}</TableCell>
                    <TableCell className="font-bold text-rose-500">{formatPKR(w.amount)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{w.notes || "—"}</TableCell>
                    <TableCell>
                      {w.receipt ? (
                        <a href={w.receipt}
                          download={`withdrawal-${w.date}.${w.receipt.startsWith("data:image") ? "png" : "pdf"}`}>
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
                        onClick={() => handleDelete(w.id)}>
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