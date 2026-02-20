import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, UserCheck, Download } from "lucide-react";
import { toast } from "sonner";
import { Witness, emptyWitness } from "../types";

interface Props {
  witnesses: Witness[];
  onChange: (witnesses: Witness[]) => void;
}

export const WitnessForm = ({ witnesses, onChange }: Props) => {
  const add = () => {
    if (witnesses.length >= 2) return;
    onChange([...witnesses, emptyWitness()]);
  };

  const remove = (idx: number) => {
    onChange(witnesses.filter((_, i) => i !== idx));
  };

  const update = (idx: number, field: keyof Witness, value: string) => {
    onChange(witnesses.map((w, i) => i === idx ? { ...w, [field]: value } : w));
  };

  const handleAgreementFile = (idx: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("File too large (max 5MB)"); return; }
    const reader = new FileReader();
    reader.onloadend = () => update(idx, "agreementFile", reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">Witnesses</p>
        {witnesses.length < 2 && (
          <Button type="button" variant="outline" size="sm" onClick={add} className="h-7 text-xs gap-1">
            <Plus className="h-3 w-3" /> Add Witness
          </Button>
        )}
      </div>

      {witnesses.length === 0 && (
        <div
          onClick={add}
          className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors"
        >
          <UserCheck className="h-6 w-6 mx-auto mb-1 text-muted-foreground opacity-50" />
          <p className="text-xs text-muted-foreground">Click to add a witness (optional, max 2)</p>
        </div>
      )}

      {witnesses.map((w, idx) => (
        <div key={idx} className="border rounded-lg p-3 space-y-2 bg-muted/20">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Witness {idx + 1}
            </p>
            <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={() => remove(idx)}>
              <Trash2 className="h-3 w-3 text-destructive" />
            </Button>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Full Name *</Label>
            <Input value={w.name} onChange={e => update(idx, "name", e.target.value)}
              placeholder="Witness name" className="h-8 text-sm" />
          </div>

          <div className="space-y-2">
            <Label className="text-xs">CNIC (13 digits)</Label>
            <Input value={w.cnic}
              onChange={e => update(idx, "cnic", e.target.value.replace(/\D/g, "").slice(0, 13))}
              placeholder="3420112345678" className="h-8 text-sm" maxLength={13} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label className="text-xs">Phone</Label>
              <Input value={w.phone} onChange={e => update(idx, "phone", e.target.value)}
                placeholder="+92 310..." className="h-8 text-sm" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Address</Label>
              <Input value={w.address} onChange={e => update(idx, "address", e.target.value)}
                placeholder="Address" className="h-8 text-sm" />
            </div>
          </div>

          {/* Agreement Upload */}
          <div className="space-y-2">
            <Label className="text-xs">Witness Agreement (Image/PDF)</Label>
            <Input type="file" accept="image/*,.pdf" onChange={handleAgreementFile(idx)}
              className="h-8 text-xs cursor-pointer" />
            {w.agreementFile && (
              <div className="flex items-center gap-2 mt-1">
                {w.agreementFile.startsWith('data:image') ? (
                  <img src={w.agreementFile} alt="Agreement" className="h-14 w-14 object-cover rounded border" />
                ) : (
                  <p className="text-xs text-emerald-500">✓ PDF uploaded</p>
                )}
                <div className="flex gap-1">
                  <a href={w.agreementFile}
                    download={`witness-${idx + 1}-agreement-${w.name || 'unknown'}.${w.agreementFile.startsWith('data:image') ? 'png' : 'pdf'}`}>
                    <Button variant="outline" size="icon" className="h-6 w-6">
                      <Download className="h-3 w-3" />
                    </Button>
                  </a>
                  <Button variant="destructive" size="icon" className="h-6 w-6"
                    onClick={() => update(idx, "agreementFile", "")}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};