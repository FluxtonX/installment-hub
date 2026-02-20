import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface Props {
  title: string;
  value: string;
  sub?: string;
  note?: string;
  icon: LucideIcon;
  color?: string;
  size?: "sm" | "md" | "lg";
}

export const StatCard = ({ title, value, sub, note, icon: Icon, color = "text-primary", size = "md" }: Props) => (
  <Card className="card-shadow">
    <CardContent className="p-5">
      <div className="flex items-center justify-between mb-3">
        <Icon className={`h-5 w-5 ${color}`} />
      </div>
      <p className={`font-bold text-foreground ${size === "lg" ? "text-3xl" : size === "sm" ? "text-lg" : "text-2xl"}`}>
        {value}
      </p>
      <p className="text-xs text-muted-foreground mt-1">{title}</p>
      {sub && <p className="text-[10px] text-muted-foreground">{sub}</p>}
      {note && <p className="text-[10px] text-muted-foreground opacity-60 italic">{note}</p>}
    </CardContent>
  </Card>
);