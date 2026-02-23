// src/features/platform/components/WithdrawProfitDialog.tsx

import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  addPlatformWithdrawal,
  getTotalRealizedPlatformProfit,
  getTotalPlatformWithdrawals,
  formatPKR,
} from "@/lib/localStorage";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const WithdrawProfitDialog = ({ open, onClose, onSuccess }: Props) => {
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [receipt, setReceipt] = useState("");
  const [date, setDate] = useState<Date>(new Date());

  const totalProfit = getTotalRealizedPlatformProfit();
  const alreadyWithdrawn = getTotalPlatformWithdrawals();
  const availableToWithdraw = Math.max(0, totalProfit - alreadyWithdrawn);

  const reset = () => {
    setAmount(""); setNotes(""); setReceipt(""); setDate(new Date());
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Max 5MB"); return; }
    const reader = new FileReader();
    reader.onloadend = () => setReceipt(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    const amt = Number(amount);
    if (!amt || amt <= 0) { toast.error("Enter a valid amount"); return; }
    if (amt > availableToWithdraw) {
      toast.error(`Cannot withdraw more than available profit (${formatPKR(availableToWithdraw)})`);
      return;
    }

    addPlatformWithdrawal({
      amount: amt,
      date: format(date, "yyyy-MM-dd"),
      notes: notes || undefined,
      receipt: receipt || undefined,
    });

    toast.success("Platform profit withdrawn successfully!");
    reset();
    onClose();
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) { reset(); onClose(); } }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Withdraw Platform Profit</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Summary */}
          <div className="bg-muted/50 rounded-lg p-3 space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Realized Profit:</span>
              <span className="font-bold text-emerald-500">{formatPKR(totalProfit)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Already Withdrawn:</span>
              <span className="font-medium text-rose-500">{formatPKR(alreadyWithdrawn)}</span>
            </div>
            <div className="flex justify-between text-sm border-t pt-1.5 mt-1">
              <span className="font-semibold">Available to Withdraw:</span>
              <span className="font-bold text-primary">{formatPKR(availableToWithdraw)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Amount (PKR) *</Label>
            <Input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder={`Max: ${formatPKR(availableToWithdraw)}`}
            />
            {Number(amount) > 0 && (
              <p className="text-xs text-muted-foreground">
                Remaining after: {formatPKR(Math.max(0, availableToWithdraw - Number(amount)))}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(date, "PPP")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={date}
                  onSelect={d => d && setDate(d)} initialFocus />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label>Notes <span className="text-muted-foreground text-xs">(Optional)</span></Label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Withdrawal purpose..." rows={2} />
          </div>

          <div className="space-y-2">
            <Label>Receipt <span className="text-muted-foreground text-xs">(Optional)</span></Label>
            <Input type="file" accept="image/*,.pdf" onChange={handleFile} className="cursor-pointer" />
            {receipt && (
              receipt.startsWith("data:image")
                ? <img src={receipt} alt="Receipt" className="h-14 w-14 object-cover rounded border mt-1" />
                : <p className="text-xs text-emerald-500 mt-1">✓ PDF uploaded</p>
            )}
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-2 border-t mt-4">
          <Button variant="outline" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={availableToWithdraw <= 0}>
            Withdraw Profit
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};