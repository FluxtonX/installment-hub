import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EMIFormData } from "../types";

interface Props {
  data: EMIFormData;
  onChange: (field: keyof EMIFormData, value: string) => void;
}

export const CustomerForm = ({ data, onChange }: Props) => (
  <div className="space-y-3">
    <p className="text-sm font-semibold text-foreground">Customer Details</p>
    <div className="space-y-2">
      <Label>Full Name *</Label>
      <Input value={data.customerName} onChange={e => onChange("customerName", e.target.value)} placeholder="e.g. Ahmed Ali" />
    </div>
    <div className="space-y-2">
      <Label>CNIC (13 digits) *</Label>
      <Input
        value={data.customerCnic}
        onChange={e => {
          const v = e.target.value.replace(/\D/g, "").slice(0, 13);
          onChange("customerCnic", v);
        }}
        placeholder="3420112345678"
        maxLength={13}
      />
      {data.customerCnic && data.customerCnic.length !== 13 && (
        <p className="text-xs text-destructive">CNIC must be exactly 13 digits</p>
      )}
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-2">
        <Label>Phone Number</Label>
        <Input value={data.customerPhone} onChange={e => onChange("customerPhone", e.target.value)} placeholder="+92 310 1234567" />
      </div>
      <div className="space-y-2">
        <Label>WhatsApp Number</Label>
        <Input value={data.customerWhatsapp} onChange={e => onChange("customerWhatsapp", e.target.value)} placeholder="+92 310 1234567" />
      </div>
    </div>
    <div className="space-y-2">
      <Label>Email</Label>
      <Input value={data.customerEmail} onChange={e => onChange("customerEmail", e.target.value)} placeholder="ahmed@email.com" />
    </div>
    <div className="space-y-2">
      <Label>Address</Label>
      <Input value={data.customerAddress} onChange={e => onChange("customerAddress", e.target.value)} placeholder="House #, Street, City" />
    </div>
  </div>
);