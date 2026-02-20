import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { addPurchase, getAvailablePool, getInvestors, formatPKR, getSettings } from "@/lib/localStorage";
import { CustomerForm } from "./CustomerForm";
import { WitnessForm } from "./WitnessForm";
import { ItemForm } from "./ItemForm";
// REMOVE this line:
import { useEMICalculations } from "../hooks/useEMICalculations";

// ADD this instead (only import what you actually use):
import { getEMIPurchaseMetrics, getNextInstallmentAmount } from "../hooks/useEMICalculations";
import { defaultFormData, type EMIFormData, type Witness } from "../types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const EMIAddDialog = ({ open, onClose, onSuccess }: Props) => {
  const [form, setForm] = useState<EMIFormData>(defaultFormData());
  const allInvestors = getInvestors().filter(i => i.status === "active");
  const availablePool = getAvailablePool();
  const settings = getSettings();

  const calc = useEMICalculations(
    form.costPrice, form.markupType, form.markupValue,
    form.advancePayment, form.installmentMonths, form.investorProfitPercent
  );

  const set = (field: keyof EMIFormData, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const handleFileChange = (field: "receipt" | "agreementFile") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("File too large (max 5MB)"); return; }
    const reader = new FileReader();
    reader.onloadend = () => setForm(prev => ({ ...prev, [field]: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const reset = () => setForm(defaultFormData());

  const handleAdd = () => {
    if (!form.customerName || !form.itemName || calc.cost <= 0) {
      toast.error("Customer name, item name, and valid cost price are required");
      return;
    }
    if (form.customerCnic && form.customerCnic.length !== 13) {
      toast.error("CNIC must be exactly 13 digits");
      return;
    }
    if (calc.cost > availablePool) {
      toast.error("Cost price exceeds available investment pool!");
      return;
    }

    addPurchase({
      customerName: form.customerName,
      customerPhone: form.customerPhone,
      customerWhatsapp: form.customerWhatsapp,
      customerEmail: form.customerEmail,
      customerCnic: form.customerCnic,
      customerAddress: form.customerAddress,
      itemName: form.itemName,
      itemCategory: form.itemCategory,
      costPrice: calc.cost,
      markupType: form.markupType,
      markupValue: calc.markup,
      sellingPrice: calc.sellingPrice,
      advancePayment: calc.advance,
      remainingAmount: calc.sellingPrice,
      installmentMonths: calc.months,
      monthlyInstallment: calc.monthlyEMI,
      paidInstallments: 0,
      investorProfitPercent: calc.profitPercent,
      investorId: form.selectedInvestorId,
      date: format(form.purchaseDate, "yyyy-MM-dd"),
      status: "active",
      receipt: form.receipt,
      agreementFile: form.agreementFile,
      installmentReceipts: [],
      witnesses: form.witnesses,
    } as any);

    toast.success("EMI purchase added!");
    reset();
    onClose();
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) { reset(); onClose(); } }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Add New Installment Purchase</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 overflow-y-auto flex-1 pr-2">
          <p className="text-xs text-muted-foreground">Available Pool: <span className="font-bold text-primary">{formatPKR(availablePool)}</span></p>
          <Separator />

          {/* Purchase Date */}
          <div className="space-y-2">
            <Label>Purchase Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(form.purchaseDate, "PPP")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarPicker mode="single" selected={form.purchaseDate} onSelect={d => d && setForm(p => ({ ...p, purchaseDate: d }))} initialFocus />
              </PopoverContent>
            </Popover>
          </div>

          <Separator />
          <CustomerForm data={form} onChange={set} />

          <Separator />
          <WitnessForm witnesses={form.witnesses} onChange={w => setForm(p => ({ ...p, witnesses: w }))} />

          <Separator />
          <ItemForm data={form} onChange={set} />

          <Separator />
          {/* Advance Payment - moved up before pricing */}
          <div className="space-y-2">
            <Label>Advance Payment (PKR)</Label>
            <Input type="number" value={form.advancePayment} onChange={e => set("advancePayment", e.target.value)} placeholder="e.g. 10000" />
            <p className="text-xs text-muted-foreground">Enter advance first — markup is applied on remaining amount</p>
          </div>

          <Separator />
          <p className="text-sm font-semibold text-foreground">Pricing & Markup</p>
          <div className="space-y-2">
            <Label>Cost Price (PKR) *</Label>
            <Input type="number" value={form.costPrice} onChange={e => set("costPrice", e.target.value)} placeholder="e.g. 60000" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Markup Type</Label>
              <Select value={form.markupType} onValueChange={v => set("markupType", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage (%)</SelectItem>
                  <SelectItem value="fixed">Fixed Amount (PKR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Markup Value</Label>
              <Input type="number" value={form.markupValue} onChange={e => set("markupValue", e.target.value)}
                placeholder={form.markupType === "percentage" ? `Default: ${settings.defaultMarkupPercentage}%` : `Default: PKR ${settings.defaultMarkupFixed}`} />
            </div>
          </div>

          {calc.cost > 0 && (
            <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
              <div className="flex justify-between"><span className="text-muted-foreground">Cost Price:</span><span>{formatPKR(calc.cost)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Advance:</span><span>{formatPKR(calc.advance)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Base for Markup:</span><span>{formatPKR(calc.cost - calc.advance)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Markup:</span><span>{formatPKR(calc.profit)}</span></div>
              <Separator />
              <div className="flex justify-between font-bold"><span>Selling Price:</span><span className="text-primary">{formatPKR(calc.sellingPrice)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Investor Share ({calc.profitPercent}%):</span><span className="text-emerald-500">{formatPKR(calc.investorShare)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Platform Share:</span><span className="text-amber-500">{formatPKR(calc.platformShare)}</span></div>
            </div>
          )}

          <Separator />
          <p className="text-sm font-semibold text-foreground">Investor Assignment</p>
          <Select value={form.selectedInvestorId} onValueChange={v => set("selectedInvestorId", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">Auto (Proportional)</SelectItem>
              {allInvestors.map(inv => (
                <SelectItem key={inv.id} value={inv.id}>{inv.name} — {formatPKR(inv.amount)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="space-y-2">
            <Label>Investor Profit %</Label>
            <Input type="number" value={form.investorProfitPercent} onChange={e => set("investorProfitPercent", e.target.value)}
              placeholder={`Default: ${settings.defaultInvestorProfitPercent}%`} min="0" max="100" />
          </div>

          <Separator />
          <p className="text-sm font-semibold text-foreground">Installment Plan</p>
          <div className="space-y-2">
            <Label>Installment Months</Label>
            <Input type="number" value={form.installmentMonths} onChange={e => set("installmentMonths", e.target.value)}
              placeholder={`Max: ${settings.maxInstallmentMonths}`} />
          </div>
          {calc.cost > 0 && (
            <div className="bg-muted/50 rounded-lg p-3 text-sm">
              <div className="flex justify-between font-bold"><span>Monthly Installment:</span><span className="text-primary">{formatPKR(calc.monthlyEMI)}</span></div>
            </div>
          )}

          <Separator />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Receipt (Image/PDF)</Label>
              <Input type="file" accept="image/*,.pdf" onChange={handleFileChange("receipt")} className="cursor-pointer" />
              {form.receipt && (form.receipt.startsWith('data:image')
                ? <img src={form.receipt} alt="Receipt" className="h-16 w-16 object-cover rounded border mt-1" />
                : <p className="text-xs text-emerald-500 mt-1">✓ PDF uploaded</p>)}
            </div>
            <div className="space-y-2">
              <Label>Agreement (Image/PDF)</Label>
              <Input type="file" accept="image/*,.pdf" onChange={handleFileChange("agreementFile")} className="cursor-pointer" />
              {form.agreementFile && (form.agreementFile.startsWith('data:image')
                ? <img src={form.agreementFile} alt="Agreement" className="h-16 w-16 object-cover rounded border mt-1" />
                : <p className="text-xs text-emerald-500 mt-1">✓ PDF uploaded</p>)}
            </div>
          </div>
        </div>
        <div className="flex gap-2 justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button onClick={handleAdd}>Add Purchase</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};