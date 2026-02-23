// src/features/emi/components/EMIAddDialog.tsx

import { useState, useEffect } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, Plus, Trash2, Building2, Users } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  addPurchase, getInvestors, getSettings, getAvailablePool,
  getTotalPlatformCapital, getTotalPlatformExpenses, getTotalPlatformWithdrawals,
  formatPKR, type Investor,
} from "@/lib/localStorage";
import { useEMICalculations } from "../hooks/useEMICalculations";

type FundingSource = "investor" | "platform";

interface Witness {
  name: string;
  cnic: string;
  address: string;
  phone: string;
  agreementFile: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const ITEM_CATEGORIES = [
  "Mobile Phone", "Laptop", "Tablet", "TV", "Refrigerator",
  "AC", "Washing Machine", "Motorcycle", "Electronics", "Furniture", "Other",
];

const emptyWitness = (): Witness => ({
  name: "", cnic: "", address: "", phone: "", agreementFile: "",
});

export const EMIAddDialog = ({ open, onClose, onSuccess }: Props) => {
  const settings = getSettings();

  // ── Funding Source ────────────────────────────────────────────────────────
  const [fundingSource, setFundingSource] = useState<FundingSource>("investor");

  // ── Customer ──────────────────────────────────────────────────────────────
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [customerCnic, setCustomerCnic] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");

  // ── Item ─────────────────────────────────────────────────────────────────
  const [itemName, setItemName] = useState("");
  const [itemCategory, setItemCategory] = useState("Mobile Phone");

  // ── Pricing ──────────────────────────────────────────────────────────────
  const [advancePayment, setAdvancePayment] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [markupType, setMarkupType] = useState<"percentage" | "fixed">(
    settings.defaultMarkupPercentage > 0 ? "percentage" : "fixed"
  );
  const [markupValue, setMarkupValue] = useState(String(settings.defaultMarkupPercentage || 15));
  const [installmentMonths, setInstallmentMonths] = useState("12");

  // ── Investor ─────────────────────────────────────────────────────────────
  const [investorProfitPercent, setInvestorProfitPercent] = useState(
    String(settings.defaultInvestorProfitPercent || 50)
  );
  const [selectedInvestorId, setSelectedInvestorId] = useState("auto");
  const [investors, setInvestors] = useState<Investor[]>([]);

  // ── Purchase Date ─────────────────────────────────────────────────────────
  const [purchaseDate, setPurchaseDate] = useState<Date>(new Date());

  // ── Witnesses ─────────────────────────────────────────────────────────────
  const [witnesses, setWitnesses] = useState<Witness[]>([]);

  // ── Files ─────────────────────────────────────────────────────────────────
  const [receipt, setReceipt] = useState("");
  const [agreementFile, setAgreementFile] = useState("");

  useEffect(() => {
    if (open) setInvestors(getInvestors().filter(i => i.status === "active"));
  }, [open]);

  // Calculations
  const calc = useEMICalculations(
    costPrice, markupType, markupValue, advancePayment,
    installmentMonths, investorProfitPercent
  );

  // Platform available balance
  const platformAvailable = Math.max(
    0,
    getTotalPlatformCapital() - getTotalPlatformExpenses() - getTotalPlatformWithdrawals()
  );

  const availablePool = getAvailablePool();

  const reset = () => {
    setFundingSource("investor");
    setCustomerName(""); setCustomerPhone(""); setCustomerEmail("");
    setCustomerWhatsapp(""); setCustomerCnic(""); setCustomerAddress("");
    setItemName(""); setItemCategory("Mobile Phone");
    setAdvancePayment(""); setCostPrice("");
    setMarkupType("percentage"); setMarkupValue("15");
    setInstallmentMonths("12");
    setInvestorProfitPercent(String(settings.defaultInvestorProfitPercent || 50));
    setSelectedInvestorId("auto");
    setPurchaseDate(new Date());
    setWitnesses([]); setReceipt(""); setAgreementFile("");
  };

  // Witness helpers
  const addWitness = () => {
    if (witnesses.length < 2) setWitnesses(w => [...w, emptyWitness()]);
  };
  const updateWitness = (i: number, field: keyof Witness, value: string) => {
    setWitnesses(w => w.map((wit, idx) => idx === i ? { ...wit, [field]: value } : wit));
  };
  const removeWitness = (i: number) => {
    setWitnesses(w => w.filter((_, idx) => idx !== i));
  };

  const handleWitnessFile = (i: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Max 5MB"); return; }
    const reader = new FileReader();
    reader.onloadend = () => updateWitness(i, "agreementFile", reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleFile = (setter: (v: string) => void) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) { toast.error("Max 5MB"); return; }
      const reader = new FileReader();
      reader.onloadend = () => setter(reader.result as string);
      reader.readAsDataURL(file);
    };

  const handleSubmit = () => {
    if (!customerName.trim()) { toast.error("Customer name required"); return; }
    if (!itemName.trim()) { toast.error("Item name required"); return; }
    if (!costPrice || calc.cost <= 0) { toast.error("Valid cost price required"); return; }
    if (calc.months <= 0) { toast.error("Installment months required"); return; }

    const costNeeded = calc.cost - calc.advance;

    // Pool check
    if (fundingSource === "investor" && costNeeded > availablePool) {
      toast.error(`Insufficient pool. Available: ${formatPKR(availablePool)}`);
      return;
    }
    if (fundingSource === "platform" && costNeeded > platformAvailable) {
      toast.error(`Insufficient platform balance. Available: ${formatPKR(platformAvailable)}`);
      return;
    }

    const sellingPrice = Math.round(calc.sellingPrice);
    const monthlyInstallment = Math.round(calc.monthlyEMI);
    const remainingAmount = sellingPrice - calc.advance;

    addPurchase({
      customerName: customerName.trim(),
      customerPhone,
      customerEmail,
      customerWhatsapp,
      customerCnic,
      customerAddress,
      witnesses: witnesses.filter(w => w.name.trim()),
      itemName: itemName.trim(),
      itemCategory,
      costPrice: calc.cost,
      markupType,
      markupValue: Number(markupValue),
      sellingPrice,
      advancePayment: calc.advance,
      remainingAmount,
      installmentMonths: calc.months,
      monthlyInstallment,
      paidInstallments: 0,
      // Platform purchases: 0% investor profit (all goes to platform)
      investorProfitPercent: fundingSource === "platform" ? 0 : Number(investorProfitPercent),
      investorId: fundingSource === "platform" ? "platform" : selectedInvestorId,
      fundingSource,
      date: format(purchaseDate, "yyyy-MM-dd"),
      status: "active",
      receipt: receipt || undefined,
      agreementFile: agreementFile || undefined,
      installmentReceipts: [],
    } as any);

    toast.success("Purchase added successfully!");
    reset();
    onClose();
    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) { reset(); onClose(); } }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Add New Purchase</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 overflow-y-auto flex-1 pr-2">

          {/* ── Funding Source ── */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Funding Source *</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFundingSource("investor")}
                className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all text-left ${
                  fundingSource === "investor"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground"
                }`}
              >
                <Users className={`h-5 w-5 shrink-0 ${fundingSource === "investor" ? "text-primary" : "text-muted-foreground"}`} />
                <div>
                  <p className={`text-sm font-semibold ${fundingSource === "investor" ? "text-primary" : ""}`}>
                    Investor Pool
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Available: {formatPKR(availablePool)}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFundingSource("platform")}
                className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all text-left ${
                  fundingSource === "platform"
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20"
                    : "border-border hover:border-muted-foreground"
                }`}
              >
                <Building2 className={`h-5 w-5 shrink-0 ${fundingSource === "platform" ? "text-emerald-600" : "text-muted-foreground"}`} />
                <div>
                  <p className={`text-sm font-semibold ${fundingSource === "platform" ? "text-emerald-600" : ""}`}>
                    Platform Capital
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Available: {formatPKR(platformAvailable)}
                  </p>
                </div>
              </button>
            </div>

            {fundingSource === "platform" && (
              <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-lg p-2.5 text-xs text-emerald-700 dark:text-emerald-400">
                100% profit stays with platform. No investor share on this purchase.
              </div>
            )}
          </div>

          <Separator />

          {/* ── Customer Info ── */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Customer Info</p>

            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input value={customerName} onChange={e => setCustomerName(e.target.value)}
                placeholder="e.g. Ahmed Khan" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={customerPhone} onChange={e => setCustomerPhone(e.target.value)}
                  placeholder="+92 300..." />
              </div>
              <div className="space-y-2">
                <Label>WhatsApp</Label>
                <Input value={customerWhatsapp} onChange={e => setCustomerWhatsapp(e.target.value)}
                  placeholder="+92 300..." />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>CNIC (13 digits)</Label>
                <Input value={customerCnic} onChange={e => setCustomerCnic(e.target.value)}
                  placeholder="XXXXX-XXXXXXX-X" maxLength={15} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={customerEmail} onChange={e => setCustomerEmail(e.target.value)}
                  placeholder="email@example.com" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Address</Label>
              <Textarea value={customerAddress} onChange={e => setCustomerAddress(e.target.value)}
                placeholder="Full address..." rows={2} />
            </div>
          </div>

          <Separator />

          {/* ── Item Info ── */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Item Info</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Item Name *</Label>
                <Input value={itemName} onChange={e => setItemName(e.target.value)}
                  placeholder="e.g. Samsung A55" />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={itemCategory} onValueChange={setItemCategory}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ITEM_CATEGORIES.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator />

          {/* ── Pricing ── */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pricing</p>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Advance Payment (PKR)</Label>
                <Input type="number" value={advancePayment}
                  onChange={e => setAdvancePayment(e.target.value)} placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label>Cost Price (PKR) *</Label>
                <Input type="number" value={costPrice}
                  onChange={e => setCostPrice(e.target.value)} placeholder="e.g. 50000" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Markup Type</Label>
                <Select value={markupType} onValueChange={(v: "percentage" | "fixed") => setMarkupType(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                    <SelectItem value="fixed">Fixed Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Markup {markupType === "percentage" ? "%" : "(PKR)"}</Label>
                <Input type="number" value={markupValue}
                  onChange={e => setMarkupValue(e.target.value)} placeholder="15" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Installment Months *</Label>
              <Input type="number" value={installmentMonths}
                onChange={e => setInstallmentMonths(e.target.value)} placeholder="12" min="1" max="60" />
            </div>

            {/* Preview */}
            {calc.cost > 0 && calc.months > 0 && (
              <div className="bg-muted/50 rounded-lg p-3 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Base for Markup:</span>
                  <span className="font-medium">{formatPKR(calc.totalPrincipal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Selling Price:</span>
                  <span className="font-bold text-primary">{formatPKR(calc.sellingPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Monthly EMI:</span>
                  <span className="font-bold text-emerald-500">{formatPKR(calc.monthlyEMI)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Profit:</span>
                  <span className="font-medium text-violet-500">{formatPKR(calc.profit)}</span>
                </div>
                {fundingSource === "investor" && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Investor Share:</span>
                      <span className="text-emerald-500">{formatPKR(calc.investorShare)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Platform Share:</span>
                      <span className="text-amber-500">{formatPKR(calc.platformShare)}</span>
                    </div>
                  </>
                )}
                {fundingSource === "platform" && (
                  <div className="flex justify-between border-t pt-1.5 mt-1">
                    <span className="text-muted-foreground font-medium">Platform Profit (100%):</span>
                    <span className="font-bold text-emerald-600">{formatPKR(calc.profit)}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <Separator />

          {/* ── Investor (only for investor-funded) ── */}
          {fundingSource === "investor" && (
            <>
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Investor Settings</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Assigned Investor</Label>
                    <Select value={selectedInvestorId} onValueChange={setSelectedInvestorId}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="auto">Auto (Proportional)</SelectItem>
                        {investors.map(i => (
                          <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Investor Profit %</Label>
                    <Input type="number" value={investorProfitPercent}
                      onChange={e => setInvestorProfitPercent(e.target.value)}
                      placeholder="50" min="0" max="100" />
                  </div>
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* ── Purchase Date ── */}
          <div className="space-y-2">
            <Label>Purchase Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(purchaseDate, "PPP")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={purchaseDate}
                  onSelect={d => d && setPurchaseDate(d)} initialFocus />
              </PopoverContent>
            </Popover>
          </div>

          <Separator />

          {/* ── Witnesses ── */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Witnesses ({witnesses.length}/2)
              </p>
              {witnesses.length < 2 && (
                <Button type="button" variant="outline" size="sm" onClick={addWitness}
                  className="h-7 text-xs gap-1">
                  <Plus className="h-3 w-3" />
                  Add Witness
                </Button>
              )}
            </div>

            {witnesses.map((w, i) => (
              <div key={i} className="border rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">Witness {i + 1}</Badge>
                  <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-destructive"
                    onClick={() => removeWitness(i)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input placeholder="Full Name" value={w.name}
                    onChange={e => updateWitness(i, "name", e.target.value)} />
                  <Input placeholder="CNIC" value={w.cnic}
                    onChange={e => updateWitness(i, "cnic", e.target.value)} maxLength={15} />
                  <Input placeholder="Phone" value={w.phone}
                    onChange={e => updateWitness(i, "phone", e.target.value)} />
                  <Input placeholder="Address" value={w.address}
                    onChange={e => updateWitness(i, "address", e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Agreement File</Label>
                  <Input type="file" accept="image/*,.pdf"
                    onChange={handleWitnessFile(i)} className="cursor-pointer" />
                  {w.agreementFile && (
                    w.agreementFile.startsWith("data:image")
                      ? <img src={w.agreementFile} alt="Agreement" className="h-12 w-12 object-cover rounded border" />
                      : <p className="text-xs text-emerald-500">✓ PDF uploaded</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <Separator />

          {/* ── Files ── */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Receipt (Image/PDF)</Label>
              <Input type="file" accept="image/*,.pdf"
                onChange={handleFile(setReceipt)} className="cursor-pointer" />
              {receipt && (
                receipt.startsWith("data:image")
                  ? <img src={receipt} alt="Receipt" className="h-12 w-12 object-cover rounded border" />
                  : <p className="text-xs text-emerald-500 mt-1">✓ PDF</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Agreement (Image/PDF)</Label>
              <Input type="file" accept="image/*,.pdf"
                onChange={handleFile(setAgreementFile)} className="cursor-pointer" />
              {agreementFile && (
                agreementFile.startsWith("data:image")
                  ? <img src={agreementFile} alt="Agreement" className="h-12 w-12 object-cover rounded border" />
                  : <p className="text-xs text-emerald-500 mt-1">✓ PDF</p>
              )}
            </div>
          </div>

        </div>

        <div className="flex gap-2 justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button onClick={handleSubmit}>Add Purchase</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};