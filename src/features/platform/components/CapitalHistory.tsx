// src/features/platform/components/CapitalHistory.tsx

import { Trash2, Download, Building2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  getPlatformCapitalEntries, deletePlatformCapital, formatPKR,
} from "@/lib/localStorage";
import { toast } from "sonner";

interface Props {
  onReload: () => void;
}

export const CapitalHistory = ({ onReload }: Props) => {
  const entries = getPlatformCapitalEntries()
    .sort((a, b) => b.date.localeCompare(a.date));

  const total = entries.reduce((s, e) => s + e.amount, 0);

  const handleDelete = (id: string) => {
    if (!confirm("Remove this capital entry?")) return;
    deletePlatformCapital(id);
    toast.success("Capital entry removed");
    onReload();
  };

  return (
    <Card className="card-shadow">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <CardTitle className="text-lg">Capital Added</CardTitle>
          <Badge variant="secondary" className="text-emerald-600">
            {formatPKR(total)} total
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
            <Building2 className="mx-auto h-8 w-8 mb-2 opacity-40" />
            <p className="text-sm">No capital added yet</p>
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
                {entries.map(e => (
                  <TableRow key={e.id}>
                    <TableCell className="text-sm text-muted-foreground">{e.date}</TableCell>
                    <TableCell className="font-bold text-emerald-500">{formatPKR(e.amount)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.notes || "—"}</TableCell>
                    <TableCell>
                      {e.receipt ? (
                        <a href={e.receipt}
                          download={`capital-${e.date}.${e.receipt.startsWith("data:image") ? "png" : "pdf"}`}>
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
                        onClick={() => handleDelete(e.id)}>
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