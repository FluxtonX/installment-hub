import { useState } from "react";
import { Eye, Trash2, Pencil, MoreHorizontal, Download } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { type EMIPurchase, deletePurchase, formatPKR } from "@/lib/localStorage";
import { getNextInstallmentAmount } from "../hooks/useEMICalculations";
import { EMIDetailDialog } from "./EMIDetailDialog";
import { EMIEditDialog } from "./EMIEditDialog";

interface Props {
  purchases: EMIPurchase[];
  onPay: (p: EMIPurchase) => void;
  onReload: () => void;
}

export const EMITable = ({ purchases, onPay, onReload }: Props) => {
  const [viewPurchase, setViewPurchase] = useState<EMIPurchase | null>(null);
  const [editPurchase, setEditPurchase] = useState<EMIPurchase | null>(null);

  const handleDelete = (id: string) => {
    deletePurchase(id);
    toast.success("Purchase removed");
    onReload();
  };

  const getStatusDisplay = (p: EMIPurchase) => {
    if (p.status === "overdue") {
      const { overdueCarried } = getNextInstallmentAmount(p);
      return (
        <div>
          <Badge variant="destructive" className="text-[10px]">overdue</Badge>
          {overdueCarried > 0 && <p className="text-[10px] text-destructive mt-0.5">Due: {formatPKR(overdueCarried)}</p>}
        </div>
      );
    }
    return (
      <Badge variant={p.status === "active" ? "default" : "secondary"}>{p.status}</Badge>
    );
  };

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Item</TableHead>
            <TableHead>Selling Price</TableHead>
            <TableHead>Paid</TableHead>
            <TableHead>Remaining</TableHead>
            <TableHead>EMIs</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Receipt</TableHead>
            <TableHead>Agreement</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {purchases.map(p => (
            <TableRow key={p.id}>
              <TableCell>
                <p className="font-medium">{p.customerName}</p>
                <p className="text-xs text-muted-foreground">{p.customerPhone}</p>
              </TableCell>
              <TableCell>
                <p className="font-medium">{p.itemName}</p>
                <p className="text-xs text-muted-foreground capitalize">{p.itemCategory}</p>
              </TableCell>
              <TableCell className="font-semibold">{formatPKR(p.sellingPrice)}</TableCell>
              <TableCell className="text-emerald-500 font-medium">
                {formatPKR(p.advancePayment + p.monthlyInstallment * p.paidInstallments)}
              </TableCell>
              <TableCell className="text-amber-500 font-medium">{formatPKR(p.remainingAmount)}</TableCell>
              <TableCell>{p.paidInstallments}/{p.installmentMonths}</TableCell>
              <TableCell>{getStatusDisplay(p)}</TableCell>
              <TableCell>
                {p.receipt
                  ? <a href={p.receipt} download={`receipt-${p.customerName}.${p.receipt.startsWith('data:image') ? 'png' : 'pdf'}`}>
                      <Button variant="outline" size="sm" className="h-7 text-xs gap-1"><Download className="h-3 w-3" />Receipt</Button>
                    </a>
                  : <span className="text-xs text-muted-foreground">—</span>}
              </TableCell>
              <TableCell>
                {p.agreementFile
                  ? <a href={p.agreementFile} download={`agreement-${p.customerName}.${p.agreementFile.startsWith('data:image') ? 'png' : 'pdf'}`}>
                      <Button variant="outline" size="sm" className="h-7 text-xs gap-1"><Download className="h-3 w-3" />Agreement</Button>
                    </a>
                  : <span className="text-xs text-muted-foreground">—</span>}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setViewPurchase(p)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setEditPurchase(p)}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                    {p.status !== "completed" && (
                      <DropdownMenuItem onClick={() => onPay(p)}>Mark Installment Paid</DropdownMenuItem>
                    )}
                    <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(p.id)}><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <EMIDetailDialog purchase={viewPurchase} open={!!viewPurchase} onClose={() => setViewPurchase(null)} />
      <EMIEditDialog purchase={editPurchase} open={!!editPurchase} onClose={() => setEditPurchase(null)} onSuccess={onReload} />
    </>
  );
};