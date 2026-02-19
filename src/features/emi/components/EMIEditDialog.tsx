import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { type EMIPurchase, updatePurchase, getSettings, getInvestors, formatPKR, calculateSellingPrice, calculateMonthlyInstallment } from "@/lib/localStorage";
import { CustomerForm } from "./CustomerForm";
import { WitnessForm } from "./WitnessForm";
import { ItemForm } from "./ItemForm";
import { type EMIFormData, type Witness } from "../types";

interface Props {
  purchase: EMIPurchase | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const EMIEditDialog = ({ purchase, open, onClose, onSuccess }: Props) => {
  const settings = getSettings();
  const allInvestors = getInvestors().filter(i => i.status === "active");

  const [form, setForm] = useState<Partial<EMIFormData>>({});
  const [editReceipt, setEditReceipt] = useState("");
  const [editAgreement, setEditAgreement] = useState("");

  useEffect(() => {
    if (purchase) {
      setForm({
        customerName: purchase.customerName,
        customerPhone: purchase.customerPhone,
        customerWhatsapp: (purchase as any).customerWhatsapp || "",
        customerEmail: purchase.customerEmail,
        customerCnic: (purchase as any).customerCnic || "",
        customerAddress: (purchase as any).customerAddress || "",
        itemName: purchase.itemName,
        itemCategory: purchase.itemCategory,
        costPrice: String(purchase.costPrice),
        markupType: purchase.markupType,
        markupValue: String(purchase.markupValue),
        advancePayment: String(purchase.advancePayment),
        installmentMonths: String(purchase.installmentMonths),
        investorProfitPercent: String(purchase.investorProfitPercent),
        selectedInvestorId: purchase.investorId,
        witnesses: (purchase as any).witnesses || [],
      });
      setEditReceipt(purchase.receipt || "");
      setEditAgreement(purchase.agreementFile || "");
    }
  }, [purchase]);

  if (!purchase) return null;

  const set = (field: keyof EMIFormData, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const editCost = Number(form.costPrice) || 0;
  const editAdvance = Number(form.advancePayment) || 0;
  const editMarkup = Number(form.markupValue) || (form.markupType === "percentage" ? settings.defaultMarkupPercentage : settings.defaultMarkupFixed);
  const editSelling = calculateSellingPrice(editCost, form.markupType || "percentage", editMarkup, editAdvance);
  const editMonthly = calculateMonthlyInstallment(editSelling, Number(form.installmentMonths) || 1);

  const handleFileChange = (setter: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("File too large (max 5MB)"); return; }
    const reader = new FileReader();
    reader.onloadend = () => setter(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!form.customerName || !form.itemName || editCost <= 0) {
      toast.error("Customer name, item name, and valid cost price are required");
      return;
    }

    updatePurchase(purchase.id, {
      customerName: form.customerName,
      customerPhone: form.customerPhone,
      customerEmail: form.customerEmail,
      itemName: form.itemName,
      itemCategory: form.itemCategory,
      costPrice: editCost,
      markupType: form.markupType,
      markupValue: editMarkup,
      sellingPrice: editSelling,
      advancePayment: editAdvance,
      remainingAmount: Math.max(0, editSelling - (purchase.paidInstallments * purchase.monthlyInstallment)),
      installmentMonths: Number(form.installmentMonths) || purchase.installmentMonths,
      monthlyInstallment: editMonthly,
      investorProfitPercent: Number(form.investorProfitPercent) || settings.defaultInvestorProfitPercent,
      investorId: form.selectedInvestorId || "auto",
      receipt: editReceipt,
      agreementFile: editAgreement,
      ...(({ customerWhatsapp: form.customerWhatsapp, customerCnic: form.customerCnic, customerAddress: form.customerAddress, witnesses: form.witnesses }) as any),
    } as any);

    toast.success("Purchase updated!");
    onClose();
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Edit Purchase</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 overflow-y-auto flex-1 pr-2">
          <Separator />
          <CustomerForm data={form as EMIFormData} onChange={set} />

          <Separator />
          <WitnessForm
            witnesses={(form.witnesses as Witness[]) || []}
            onChange={w => setForm(p => ({ ...p, witnesses: w }))}
          />

          <Separator />
          <ItemForm data={form as EMIFormData} onChange={set} />

          <Separator />
          <div className="space-y-2">
            <Label>Advance Payment (PKR)</Label>
            <Input type="number" value={form.advancePayment || ""} onChange={e => set("advancePayment", e.target.value)} />
          </div>

          <Separator />
          <p className="text-sm font-semibold">Pricing & Markup</p>
          <div className="space-y-2">
            <Label>Cost Price (PKR) *</Label>
            <Input type="number" value={form.costPrice || ""} onChange={e => set("costPrice", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Markup Type</Label>
              <Select value={form.markupType} onValueChange={v => set("markupType", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage (%)</SelectItem>
                  <SelectItem value="fixed">Fixed (PKR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Markup Value</Label>
              <Input type="number" value={form.markupValue || ""} onChange={e => set("markupValue", e.target.value)} />
            </div>
          </div>

          {editCost > 0 && (
            <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
              <div className="flex justify-between"><span className="text-muted-foreground">Selling Price:</span><span className="font-bold text-primary">{formatPKR(editSelling)}</span></div>
              <div className="flex justify-between font-bold"><span>New Monthly Installment:</span><span className="text-primary">{formatPKR(editMonthly)}</span></div>
              <p className="text-[10px] text-amber-500">⚠️ Recalculates future installments only</p>
            </div>
          )}

          <Separator />
          <p className="text-sm font-semibold">Installment Plan</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Installment Months</Label>
              <Input type="number" value={form.installmentMonths || ""} onChange={e => set("installmentMonths", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Investor Profit %</Label>
              <Input type="number" value={form.investorProfitPercent || ""} onChange={e => set("investorProfitPercent", e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Assign Investor</Label>
            <Select value={form.selectedInvestorId || "auto"} onValueChange={v => set("selectedInvestorId", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">Auto (Proportional)</SelectItem>
                {allInvestors.map(inv => (
                  <SelectItem key={inv.id} value={inv.id}>{inv.name} — {formatPKR(inv.amount)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Receipt</Label>
              <Input type="file" accept="image/*,.pdf" onChange={handleFileChange(setEditReceipt)} className="cursor-pointer" />
              {editReceipt && (
                <div className="relative w-fit mt-1">
                  {editReceipt.startsWith('data:image')
                    ? <img src={editReceipt} alt="Receipt" className="h-16 w-16 object-cover rounded border" />
                    : <p className="text-xs text-emerald-500">✓ PDF uploaded</p>}
                  <Button size="icon" variant="destructive" className="absolute -top-2 -right-2 h-5 w-5" onClick={() => setEditReceipt("")}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label>Agreement</Label>
              <Input type="file" accept="image/*,.pdf" onChange={handleFileChange(setEditAgreement)} className="cursor-pointer" />
              {editAgreement && (
                <div className="relative w-fit mt-1">
                  {editAgreement.startsWith('data:image')
                    ? <img src={editAgreement} alt="Agreement" className="h-16 w-16 object-cover rounded border" />
                    : <p className="text-xs text-emerald-500">✓ PDF uploaded</p>}
                  <Button size="icon" variant="destructive" className="absolute -top-2 -right-2 h-5 w-5" onClick={() => setEditAgreement("")}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-4 border-t">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};