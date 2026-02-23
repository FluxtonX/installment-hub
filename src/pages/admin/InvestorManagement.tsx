

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  type Investor, getInvestors, addInvestor, deleteInvestor, updateInvestor,
} from "@/lib/localStorage";
import { InvestorList } from "@/features/investor/components/InvestorList";
import { InvestorDetailDialog } from "@/features/investor/components/InvestorDetailDialog";
import { TransactionDialog, type TxType } from "@/features/investor/components/TransactionDialogs";
// ✅ CHANGED: Import InvestorStatCards (was not used before — old page used inline cards)
import { InvestorStatCards } from "@/features/investor/components/InvestorStatCards";

// ─── Investor Form Dialog (Add + Edit combined) ───────────────────────────────
const InvestorFormDialog = ({
  open, onClose, onSuccess, editingInvestor,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingInvestor: Investor | null;
}) => {
  const isEdit = !!editingInvestor;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [receipt, setReceipt] = useState("");
  const [agreementFile, setAgreementFile] = useState("");
  const [investorDate, setInvestorDate] = useState<Date>(new Date());
  const [profitDate, setProfitDate] = useState<Date>(() => {
    const d = new Date(); d.setDate(d.getDate() + 30); return d;
  });
  const [profitDateStr, setProfitDateStr] = useState("");

  useEffect(() => {
    if (open) {
      if (editingInvestor) {
        setName(editingInvestor.name);
        setPhone(editingInvestor.phone);
        setEmail(editingInvestor.email);
        setAmount(String(editingInvestor.amount));
        setNotes(editingInvestor.notes);
        setStatus(editingInvestor.status);
        setReceipt(editingInvestor.receipt || "");
        setAgreementFile(editingInvestor.agreementFile || "");
        setProfitDateStr(editingInvestor.profitDate || "");
      } else {
        setName(""); setPhone(""); setEmail(""); setAmount("");
        setNotes(""); setStatus("active"); setReceipt(""); setAgreementFile("");
        setInvestorDate(new Date());
        const d = new Date(); d.setDate(d.getDate() + 30);
        setProfitDate(d); setProfitDateStr("");
      }
    }
  }, [open, editingInvestor]);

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
    if (!name || !amount || Number(amount) <= 0) {
      toast.error("Name and valid amount required"); return;
    }
    if (isEdit && editingInvestor) {
      updateInvestor(editingInvestor.id, {
        name, phone, email, amount: Number(amount),
        notes, status, receipt, agreementFile,
        profitDate: profitDateStr,
      });
      toast.success("Investor updated!");
    } else {
      addInvestor({
        name, phone, email,
        amount: Number(amount),
        initialAmount: Number(amount),
        date: format(investorDate, "yyyy-MM-dd"),
        profitDate: format(profitDate, "yyyy-MM-dd"),
        status, notes, receipt, agreementFile,
      });
      toast.success("Investor added!");
    }
    onClose(); onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Investor" : "Add New Investor"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 overflow-y-auto flex-1 pr-2">

          <div className="space-y-2">
            <Label>Full Name *</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ali Hassan" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+92 300 1234567" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="ali@email.com" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Investment Amount (PKR) *</Label>
            <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 500000" />
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={(v: "active" | "inactive") => setStatus(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {!isEdit && (
            <div className="space-y-2">
              <Label>Joining Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />{format(investorDate, "PPP")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={investorDate}
                    onSelect={d => d && setInvestorDate(d)} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          )}

          <div className="space-y-2">
            <Label>Profit Start Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {isEdit
                    ? (profitDateStr ? format(new Date(profitDateStr), "PPP") : "Pick a date")
                    : format(profitDate, "PPP")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                {isEdit
                  ? <Calendar mode="single"
                      selected={profitDateStr ? new Date(profitDateStr) : undefined}
                      onSelect={d => d && setProfitDateStr(format(d, "yyyy-MM-dd"))}
                      initialFocus />
                  : <Calendar mode="single"
                      selected={profitDate}
                      onSelect={d => d && setProfitDate(d)}
                      initialFocus />}
              </PopoverContent>
            </Popover>
            <p className="text-xs text-muted-foreground">
              Profit activates on this date (default: 30 days)
            </p>
          </div>

          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Optional notes..." rows={2} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Receipt (Image/PDF)</Label>
              <Input type="file" accept="image/*,.pdf"
                onChange={handleFile(setReceipt)} className="cursor-pointer" />
              {receipt && (
                receipt.startsWith("data:image")
                  ? <img src={receipt} alt="Receipt" className="h-14 w-14 object-cover rounded border mt-1" />
                  : <p className="text-xs text-emerald-500 mt-1">✓ PDF</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Agreement (Image/PDF)</Label>
              <Input type="file" accept="image/*,.pdf"
                onChange={handleFile(setAgreementFile)} className="cursor-pointer" />
              {agreementFile && (
                agreementFile.startsWith("data:image")
                  ? <img src={agreementFile} alt="Agreement" className="h-14 w-14 object-cover rounded border mt-1" />
                  : <p className="text-xs text-emerald-500 mt-1">✓ PDF</p>
              )}
            </div>
          </div>

        </div>
        <div className="flex gap-2 justify-end pt-4 border-t">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>{isEdit ? "Save Changes" : "Add Investor"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
const InvestorManagement = () => {
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [search, setSearch] = useState("");
  const [viewInvestor, setViewInvestor] = useState<Investor | null>(null);
  const [editInvestor, setEditInvestor] = useState<Investor | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [txInvestor, setTxInvestor] = useState<Investor | null>(null);
  const [txType, setTxType] = useState<TxType>("withdraw");
  const [showTx, setShowTx] = useState(false);

  const reload = () => setInvestors(getInvestors());
  useEffect(() => { reload(); }, []);

  const handleTransaction = (inv: Investor, type: TxType) => {
    setTxInvestor(inv); setTxType(type); setShowTx(true);
  };

  const handleToggleStatus = (inv: Investor) => {
    updateInvestor(inv.id, { status: inv.status === "active" ? "inactive" : "active" });
    toast.success("Status updated");
    reload();
  };

  const handleDelete = (id: string) => {
    deleteInvestor(id);
    toast.success("Investor removed");
    reload();
  };

  const filtered = investors.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Investor Management</h1>
          <p className="text-muted-foreground text-sm">Manage investors and track capital pool</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" />Add Investor
        </Button>
      </div>

      {/*
        ✅ CHANGED HERE:
        OLD code was an inline 4-card grid like this:
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[ Total Investors, Total Invested, Available Pool, Active Investors ].map(...)}
          </div>

        NEW code uses <InvestorStatCards /> which renders 8 cards across 2 rows:
          Row 1: Total Investors | Active Investors | Total Capital | Available Pool
          Row 2: Allocated Capital | Total Earned Profit | Pending Withdraw | Total Withdrawn
      */}
      <InvestorStatCards />

      <InvestorList
        investors={filtered}
        search={search}
        onSearchChange={setSearch}
        onView={setViewInvestor}
        onEdit={inv => { setEditInvestor(inv); setShowEdit(true); }}
        onTransaction={handleTransaction}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDelete}
      />

      <InvestorFormDialog
        open={showForm}
        onClose={() => setShowForm(false)}
        onSuccess={reload}
        editingInvestor={null}
      />
      <InvestorFormDialog
        open={showEdit}
        onClose={() => { setShowEdit(false); setEditInvestor(null); }}
        onSuccess={reload}
        editingInvestor={editInvestor}
      />
      <InvestorDetailDialog
        investor={viewInvestor}
        open={!!viewInvestor}
        onClose={() => setViewInvestor(null)}
      />
      <TransactionDialog
        investor={txInvestor}
        open={showTx}
        type={txType}
        onClose={() => { setShowTx(false); setTxInvestor(null); }}
        onSuccess={reload}
      />
    </div>
  );
};

export default InvestorManagement;