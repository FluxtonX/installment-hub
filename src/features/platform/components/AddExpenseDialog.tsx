// src/features/platform/components/AddExpenseDialog.tsx

import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { addPlatformExpense, type PlatformExpense } from "@/lib/localStorage";

type ExpenseCategory = PlatformExpense["category"];

const CATEGORIES: { value: ExpenseCategory; label: string }[] = [
  { value: "office_rent", label: "Office Rent" },
  { value: "utilities", label: "Utilities" },
  { value: "salaries", label: "Salaries" },
  { value: "marketing", label: "Marketing" },
  { value: "maintenance", label: "Maintenance" },
  { value: "other", label: "Other" },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddExpenseDialog = ({ open, onClose, onSuccess }: Props) => {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("other");
  const [description, setDescription] = useState("");
  const [receipt, setReceipt] = useState("");
  const [date, setDate] = useState<Date>(new Date());

  const reset = () => {
    setAmount(""); setCategory("other"); setDescription(""); setReceipt(""); setDate(new Date());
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
    if (!description.trim()) { toast.error("Description is required"); return; }

    addPlatformExpense({
      amount: amt,
      category,
      description: description.trim(),
      date: format(date, "yyyy-MM-dd"),
      receipt: receipt || undefined,
    });

    toast.success("Expense recorded successfully!");
    reset();
    onClose();
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) { reset(); onClose(); } }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Office Expense</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Amount (PKR) *</Label>
              <Input type="number" value={amount}
                onChange={e => setAmount(e.target.value)} placeholder="e.g. 15000" />
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <Select value={category} onValueChange={(v: ExpenseCategory) => setCategory(v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description *</Label>
            <Input value={description} onChange={e => setDescription(e.target.value)}
              placeholder="e.g. Monthly office rent - Feb 2026" />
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
          <Button variant="destructive" onClick={handleSubmit}>Record Expense</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};