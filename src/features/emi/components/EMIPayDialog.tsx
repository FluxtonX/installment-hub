// src/features/emi/components/EMIPayDialog.tsx

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  type EMIPurchase,
  updatePurchase,
  formatPKR,
  recordInstallmentPrincipalRecovery,
} from "@/lib/localStorage";
import { getNextInstallmentAmount } from "../hooks/useEMICalculations";

interface Props {
  purchase: EMIPurchase | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const EMIPayDialog = ({ purchase, open, onClose, onSuccess }: Props) => {
  const [paymentType, setPaymentType] = useState<"full" | "custom">("full");
  const [customAmount, setCustomAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState<Date>(new Date());
  const [receipt, setReceipt] = useState("");

  const nextInstallment = purchase ? getNextInstallmentAmount(purchase) : null;

  useEffect(() => {
    if (open) {
      setPaymentType("full");
      setCustomAmount("");
      setPaymentDate(new Date());
      setReceipt("");
    }
  }, [open]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Max file size is 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setReceipt(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handlePay = () => {
    if (!purchase) return;

    const dateStr = format(paymentDate, "yyyy-MM-dd");

    if (paymentType === "full") {
      // ── Full Installment Payment ──────────────────────────────────────────
      const amount = nextInstallment?.nextAmount || purchase.monthlyInstallment;
      const newPaidCount = purchase.paidInstallments + 1;
      const isComplete = newPaidCount >= purchase.installmentMonths;

      // Recalculate remaining amount
      const newRemaining = Math.max(
        0,
        purchase.remainingAmount - purchase.monthlyInstallment
      );

      // Add to installment receipts
      const newReceipts = [
        ...(purchase.installmentReceipts || []),
        { date: dateStr, amount, receipt: receipt || undefined, type: "full" as const },
      ];

      updatePurchase(purchase.id, {
        paidInstallments: newPaidCount,
        remainingAmount: newRemaining,
        status: isComplete ? "completed" : "active",
        installmentReceipts: newReceipts,
      });

      // ── Principal Recovery ────────────────────────────────────────────────
      // This is the key change: return principal portion to investor pool
      recordInstallmentPrincipalRecovery(
        { ...purchase, installmentReceipts: newReceipts },
        dateStr
      );

      toast.success(
        isComplete
          ? "🎉 Final installment paid! Purchase completed."
          : `Installment ${newPaidCount}/${purchase.installmentMonths} paid. Pool updated.`
      );
    } else {
      // ── Partial / Custom Payment ──────────────────────────────────────────
      const amount = Number(customAmount);
      if (!amount || amount <= 0) {
        toast.error("Enter a valid amount");
        return;
      }
      if (amount > (purchase.remainingAmount || 0)) {
        toast.error("Amount exceeds remaining balance");
        return;
      }

      const newReceipts = [
        ...(purchase.installmentReceipts || []),
        {
          date: dateStr,
          amount,
          receipt: receipt || undefined,
          type: "custom" as const,
        },
      ];

      // Check if partial payments now total a full installment
      const totalPartial = newReceipts
        .filter((r) => r.type === "custom")
        .reduce((s, r) => s + r.amount, 0);

      const fullFromPartial = Math.floor(
        totalPartial / purchase.monthlyInstallment
      );
      const previousFullFromPartial = Math.floor(
        (totalPartial - amount) / purchase.monthlyInstallment
      );
      const newFullInstallmentsFromPartial =
        fullFromPartial - previousFullFromPartial;

      let newPaidCount = purchase.paidInstallments + newFullInstallmentsFromPartial;
      let newRemaining = Math.max(0, purchase.remainingAmount - amount);

      updatePurchase(purchase.id, {
        paidInstallments: newPaidCount,
        remainingAmount: newRemaining,
        installmentReceipts: newReceipts,
        status: newRemaining === 0 ? "completed" : "active",
      });

      // Trigger principal recovery for each newly completed installment from partial payments
      if (newFullInstallmentsFromPartial > 0) {
        for (let i = 0; i < newFullInstallmentsFromPartial; i++) {
          recordInstallmentPrincipalRecovery(
            { ...purchase, installmentReceipts: newReceipts },
            dateStr
          );
        }
      }

      toast.success(`Partial payment of ${formatPKR(amount)} recorded.`);
    }

    onClose();
    onSuccess();
  };

  if (!purchase) return null;

  const isOverdue = nextInstallment && nextInstallment.overdueCarried > 0;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Record Payment</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto flex-1 pr-1">

          {/* Purchase Summary */}
          <div className="bg-muted/50 rounded-lg p-3 space-y-1.5">
            <p className="text-sm font-semibold">{purchase.customerName}</p>
            <p className="text-xs text-muted-foreground">
              {purchase.itemName} • {purchase.paidInstallments}/{purchase.installmentMonths} paid
            </p>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-muted-foreground">Remaining:</span>
              <span className="font-bold text-amber-500">
                {formatPKR(purchase.remainingAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Monthly EMI:</span>
              <span className="font-medium">
                {formatPKR(purchase.monthlyInstallment)}
              </span>
            </div>
          </div>

          {/* Overdue Alert */}
          {isOverdue && (
            <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/30 rounded-lg p-3">
              <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-destructive">
                  Overdue Amount: {formatPKR(nextInstallment.overdueCarried)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Total due (base + overdue): {formatPKR(nextInstallment.nextAmount)}
                </p>
              </div>
            </div>
          )}

          {/* Principal Recovery Info */}
          {paymentType === "full" && (
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-lg p-3">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1.5">
                On Payment — Pool Effect
              </p>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Principal returned to pool:</span>
                  <span className="font-medium text-emerald-600">
                    +{formatPKR(
                      (purchase.costPrice - purchase.advancePayment) /
                        purchase.installmentMonths
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Profit distributed:</span>
                  <span className="font-medium text-violet-600">
                    +{formatPKR(
                      (purchase.sellingPrice -
                        (purchase.costPrice - purchase.advancePayment)) /
                        purchase.installmentMonths
                    )}
                  </span>
                </div>
              </div>
            </div>
          )}

          <Separator />

          {/* Payment Type */}
          <div className="space-y-2">
            <Label>Payment Type</Label>
            <Select
              value={paymentType}
              onValueChange={(v: "full" | "custom") => setPaymentType(v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="full">
                  Full Installment —{" "}
                  {formatPKR(
                    nextInstallment?.nextAmount || purchase.monthlyInstallment
                  )}
                </SelectItem>
                <SelectItem value="custom">Partial / Custom Amount</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Custom Amount */}
          {paymentType === "custom" && (
            <div className="space-y-2">
              <Label>Amount (PKR) *</Label>
              <Input
                type="number"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder={`Max: ${formatPKR(purchase.remainingAmount)}`}
              />
              {Number(customAmount) > 0 && (
                <p className="text-xs text-muted-foreground">
                  Remaining after:{" "}
                  {formatPKR(
                    Math.max(
                      0,
                      purchase.remainingAmount - Number(customAmount)
                    )
                  )}
                </p>
              )}
            </div>
          )}

          {/* Payment Date */}
          <div className="space-y-2">
            <Label>Payment Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn("w-full justify-start text-left font-normal")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(paymentDate, "PPP")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={paymentDate}
                  onSelect={(d) => d && setPaymentDate(d)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Receipt Upload */}
          <div className="space-y-2">
            <Label>
              Receipt{" "}
              <span className="text-muted-foreground text-xs">(Optional)</span>
            </Label>
            <Input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFile}
              className="cursor-pointer"
            />
            {receipt &&
              (receipt.startsWith("data:image") ? (
                <img
                  src={receipt}
                  alt="Receipt"
                  className="h-16 w-16 object-cover rounded border mt-1"
                />
              ) : (
                <p className="text-xs text-emerald-500 mt-1">✓ PDF uploaded</p>
              ))}
          </div>

          {/* Installment progress preview */}
          <div className="bg-muted/30 rounded-lg p-2.5">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-muted-foreground">After this payment:</span>
              <span className="font-medium">
                {paymentType === "full"
                  ? `${purchase.paidInstallments + 1}/${purchase.installmentMonths}`
                  : `${purchase.paidInstallments}/${purchase.installmentMonths}`}{" "}
                installments
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-1.5">
              <div
                className="bg-primary h-1.5 rounded-full transition-all"
                style={{
                  width: `${Math.min(
                    ((paymentType === "full"
                      ? purchase.paidInstallments + 1
                      : purchase.paidInstallments) /
                      purchase.installmentMonths) *
                      100,
                    100
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handlePay}
            disabled={
              paymentType === "custom" &&
              (!customAmount || Number(customAmount) <= 0)
            }
          >
            Confirm Payment
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};