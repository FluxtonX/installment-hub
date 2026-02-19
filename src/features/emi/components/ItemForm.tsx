import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Package } from "lucide-react";
import { EMIFormData } from "../types";

interface Props {
  data: EMIFormData;
  onChange: (field: keyof EMIFormData, value: string) => void;
}

export const ItemForm = ({ data, onChange }: Props) => (
  <div className="space-y-3">
    <p className="text-sm font-semibold text-foreground">Item Details</p>
    <div className="space-y-2">
      <Label>Select from Inventory <span className="text-xs text-muted-foreground">(Coming Soon)</span></Label>
      <div className="flex items-center gap-2 h-9 w-full rounded-md border border-input bg-muted/50 px-3 py-2 text-sm text-muted-foreground cursor-not-allowed opacity-70">
        <Package className="h-3.5 w-3.5 shrink-0" />
        <span>— Inventory not connected yet —</span>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-2">
        <Label>Item Name *</Label>
        <Input value={data.itemName} onChange={e => onChange("itemName", e.target.value)} placeholder="e.g. iPhone 15" />
      </div>
      <div className="space-y-2">
        <Label>Category</Label>
        <Select value={data.itemCategory} onValueChange={v => onChange("itemCategory", v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="mobile">Mobile Phone</SelectItem>
            <SelectItem value="laptop">Laptop</SelectItem>
            <SelectItem value="tablet">Tablet</SelectItem>
            <SelectItem value="appliance">Home Appliance</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  </div>
);