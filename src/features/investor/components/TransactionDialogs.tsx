import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  type Investor, formatPKR, getInvestorEarnedProfit,
  reinvestProfit, increaseInvestment, decreaseInvestment,
  withdrawProfit, hasFullWithdrawalInMonth, getMonthlyWithdrawals,
} from "@/lib/localStorage";

export type TxType = "reinvest" | "increase" | "decrease" | "withdraw";

interface Props {
  investor: Investor | null;
  open: boolean;
  type: TxType;
  onClose: () => void;
  onSuccess: () => void;
}

const titles: Record<TxType, string> = {
  reinvest: "Reinvest Profit",
  increase: "Increase Investment",
  decrease: "Decrease Investment",
  withdraw: "Withdraw Profit",
};

export const TransactionDialog = ({ investor, open, type, onClose, onSuccess }: Props) => {
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [receipt, setReceipt] = useState("");
  const [withdrawType, setWithdrawType] = useState<"full" | "custom">("full");
  const [withdrawDate, setWithdrawDate] = useState<Date>(new Date());

  const earnedProfit = investor ? getInvestorEarnedProfit(investor.id) : 0;
  const selectedMonth = format(withdrawDate, "yyyy-MM");
  const monthWithdrawals = investor ? getMonthlyWithdrawals(investor.id, selectedMonth) : 0;
  const fullWithdrawAlreadyDone = investor ? hasFullWithdrawalInMonth(investor.id, selectedMonth) : false;

  // Auto-fill full withdrawal amount
  useEffect(() => {
    if (type === "withdraw" && withdrawType === "full") {
      setAmount(String(earnedProfit));
    }
  }, [type, withdrawType, earnedProfit]);

  const reset = () => {
    setAmount("");
    setNotes("");
    setReceipt("");
    setWithdrawType("full");
    setWithdrawDate(new Date());
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Max file size is 5MB"); return; }
    const reader = new FileReader();
    reader.onloadend = () => setReceipt(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    if (!investor) return;
    const amt = Number(amount);
    if (!amt || amt <= 0) { toast.error("Valid amount is required"); return; }

    try {
      if (type === "reinvest") {
        if (amt > earnedProfit) { toast.error("Cannot reinvest more than earned profit"); return; }
        reinvestProfit(investor.id, amt, receipt || undefined);
        toast.success("Profit reinvested successfully!");

      } else if (type === "increase") {
        increaseInvestment(investor.id, amt, notes || undefined, receipt || undefined);
        toast.success("Investment increased successfully!");

      } else if (type === "decrease") {
        if (amt > investor.amount) { toast.error("Cannot decrease more than current investment"); return; }
        decreaseInvestment(investor.id, amt, notes || undefined, receipt || undefined);
        toast.success("Investment decreased successfully!");

      } else if (type === "withdraw") {
        if (amt > earnedProfit) { toast.error("Cannot withdraw more than earned profit"); return; }
        if (withdrawType === "full" && fullWithdrawAlreadyDone) {
          toast.error("Full withdrawal already made this month"); return;
        }
        if (withdrawType === "custom" && monthWithdrawals + amt > earnedProfit) {
          toast.error("This would exceed available profit"); return;
        }
        withdrawProfit(investor.id, amt, withdrawType, format(withdrawDate, "yyyy-MM-dd"), notes || undefined, receipt || undefined);
        toast.success("Profit withdrawn successfully!");
      }

      reset();
      onClose();
      onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    }
  };

  if (!investor) return null;

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) { reset(); onClose(); } }}>
      <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{titles[type]}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto flex-1 pr-1">
          {/* Info Block */}
          <div className="bg-muted/50 rounded-lg p-3 space-y-1.5">
            <p className="text-sm text-muted-foreground">
              Investor: <span className="font-bold text-foreground">{investor.name}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Current Investment: <span className="font-bold text-primary">{formatPKR(investor.amount)}</span>
            </p>
            {(type === "reinvest" || type === "withdraw") && (
              <p className="text-sm text-muted-foreground">
                Available Profit: <span className="font-bold text-emerald-500">{formatPKR(earnedProfit)}</span>
              </p>
            )}
            {type === "withdraw" && monthWithdrawals > 0 && (
              <p className="text-sm text-muted-foreground">
                This Month Withdrawn: <span className="font-bold text-amber-500">{formatPKR(monthWithdrawals)}</span>
              </p>
            )}
          </div>

          {/* Withdraw-specific fields */}
          {type === "withdraw" && (
            <>
              <div className="space-y-2">
                <Label>Withdrawal Type</Label>
                <Select value={withdrawType} onValueChange={(v: "full" | "custom") => {
                  setWithdrawType(v);
                  if (v === "full") setAmount(String(earnedProfit));
                  else setAmount("");
                }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full">Full Withdrawal (All Profit)</SelectItem>
                    <SelectItem value="custom">Custom Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Withdrawal Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {format(withdrawDate, "PPP")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={withdrawDate} onSelect={d => d && setWithdrawDate(d)} initialFocus />
                  </PopoverContent>
                </Popover>
                {fullWithdrawAlreadyDone && (
                  <p className="text-xs text-destructive">⚠️ Full withdrawal already made this month</p>
                )}
              </div>
            </>
          )}

          {/* Amount */}
          <div className="space-y-2">
            <Label>Amount (PKR) *</Label>
            <Input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              disabled={type === "withdraw" && withdrawType === "full"}
              placeholder="Enter amount"
            />
            {type === "withdraw" && withdrawType === "custom" && Number(amount) > 0 && (
              <p className="text-xs text-muted-foreground">
                Remaining after this: {formatPKR(Math.max(0, earnedProfit - monthWithdrawals - Number(amount)))}
              </p>
            )}
          </div>

          {/* Notes for relevant types */}
          {(type === "increase" || type === "decrease" || type === "withdraw") && (
            <div className="space-y-2">
              <Label>Notes <span className="text-muted-foreground text-xs">(Optional)</span></Label>
              <Textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Add any notes..."
                rows={2}
              />
            </div>
          )}

          {/* Receipt */}
          <div className="space-y-2">
            <Label>Receipt <span className="text-muted-foreground text-xs">(Optional)</span></Label>
            <Input type="file" accept="image/*,.pdf" onChange={handleFile} className="cursor-pointer" />
            {receipt && (
              receipt.startsWith("data:image")
                ? <img src={receipt} alt="Receipt" className="h-16 w-16 object-cover rounded border mt-1" />
                : <p className="text-xs text-emerald-500 mt-1">✓ PDF uploaded</p>
            )}
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant={type === "decrease" ? "destructive" : "default"}
            disabled={type === "withdraw" && withdrawType === "full" && fullWithdrawAlreadyDone}
          >
            {titles[type]}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};