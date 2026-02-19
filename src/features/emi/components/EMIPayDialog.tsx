import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { type EMIPurchase, updatePurchase, formatPKR } from "@/lib/localStorage";
import { getNextInstallmentAmount } from "../hooks/useEMICalculations";

interface Props {
  purchase: EMIPurchase | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const EMIPayDialog = ({ purchase, open, onClose, onSuccess }: Props) => {
  const [payType, setPayType] = useState<"full" | "custom">("full");
  const [payAmount, setPayAmount] = useState("");
  const [payReceipt, setPayReceipt] = useState("");
  const [payDate, setPayDate] = useState<Date>(new Date());

  if (!purchase) return null;

  const { nextAmount, overdueCarried } = getNextInstallmentAmount(purchase);

  const handleOpen = () => {
    setPayType("full");
    setPayAmount(String(nextAmount));
    setPayReceipt("");
    setPayDate(new Date());
  };

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("File size should be less than 5MB"); return; }
    const reader = new FileReader();
    reader.onloadend = () => setPayReceipt(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    const amount = Number(payAmount);
    if (!amount || amount <= 0) { toast.error("Valid amount is required"); return; }

    const isFullInstallment = amount >= nextAmount;
    const newPaid = isFullInstallment ? purchase.paidInstallments + 1 : purchase.paidInstallments;
    const newRemaining = Math.max(0, purchase.remainingAmount - amount);

    const newReceipts = [
      ...(purchase.installmentReceipts || []),
      {
        date: format(payDate, "yyyy-MM-dd"),
        amount,
        receipt: payReceipt || undefined,
        type: isFullInstallment ? "full" as const : "custom" as const,
      }
    ];

    updatePurchase(purchase.id, {
      paidInstallments: newPaid,
      remainingAmount: newRemaining,
      status: newRemaining <= 0 ? "completed" : isFullInstallment ? "active" : "overdue",
      installmentReceipts: newReceipts,
    });

    toast.success(isFullInstallment ? "Installment paid!" : "Partial payment recorded");
    onClose();
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); else handleOpen(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Record Installment Payment</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="bg-muted/50 rounded-lg p-3 space-y-1">
            <p className="text-sm text-muted-foreground">Customer: <span className="font-bold text-foreground">{purchase.customerName}</span></p>
            <p className="text-sm text-muted-foreground">Item: <span className="font-bold text-foreground">{purchase.itemName}</span></p>
            <p className="text-sm text-muted-foreground">Monthly Installment: <span className="font-bold text-primary">{formatPKR(purchase.monthlyInstallment)}</span></p>
            {overdueCarried > 0 && (
              <p className="text-sm text-destructive font-medium">⚠️ Overdue Amount: {formatPKR(overdueCarried)} (added to next payment)</p>
            )}
            <p className="text-sm text-muted-foreground">
              Amount Due Now: <span className="font-bold text-amber-500">{formatPKR(nextAmount)}</span>
              {overdueCarried > 0 && <span className="text-xs text-muted-foreground ml-1">(base + overdue)</span>}
            </p>
            <p className="text-sm text-muted-foreground">Remaining Balance: <span className="font-bold">{formatPKR(purchase.remainingAmount)}</span></p>
            <p className="text-sm text-muted-foreground">Progress: <span className="font-bold">{purchase.paidInstallments}/{purchase.installmentMonths}</span></p>
          </div>

          <div className="space-y-2">
            <Label>Payment Type</Label>
            <Select value={payType} onValueChange={(v: "full" | "custom") => {
              setPayType(v);
              if (v === "full") setPayAmount(String(nextAmount));
              else setPayAmount("");
            }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="full">Full Due Amount ({formatPKR(nextAmount)})</SelectItem>
                <SelectItem value="custom">Custom / Partial Amount</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Amount Paid (PKR) *</Label>
            <Input
              type="number"
              value={payAmount}
              onChange={e => setPayAmount(e.target.value)}
              disabled={payType === "full"}
              placeholder="Enter amount"
            />
            {payType === "custom" && Number(payAmount) > 0 && Number(payAmount) < nextAmount && (
              <p className="text-xs text-amber-500">
                ⚠️ Partial — remaining {formatPKR(nextAmount - Number(payAmount))} will carry to next installment
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Payment Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(payDate, "PPP")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarPicker mode="single" selected={payDate} onSelect={d => d && setPayDate(d)} initialFocus />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label>Receipt (Optional)</Label>
            <Input type="file" accept="image/*,.pdf" onChange={handleReceiptChange} className="cursor-pointer" />
            {payReceipt && (
              payReceipt.startsWith('data:image')
                ? <img src={payReceipt} alt="Receipt" className="h-20 w-20 object-cover rounded border mt-1" />
                : <p className="text-xs text-emerald-500 mt-1">✓ PDF uploaded</p>
            )}
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSubmit}>Record Payment</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};