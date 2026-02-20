// src/features/emi/components/PaymentProgressBar.tsx

interface Props {
  paid: number;
  total: number;
  showLabel?: boolean;
  size?: "sm" | "md";
}

export const PaymentProgressBar = ({
  paid,
  total,
  showLabel = true,
  size = "md",
}: Props) => {
  const percent = total > 0 ? Math.round((paid / total) * 100) : 0;

  const barColor =
    percent >= 100
      ? "bg-emerald-500"
      : percent >= 50
      ? "bg-primary"
      : "bg-amber-500";

  const height = size === "sm" ? "h-1.5" : "h-2.5";

  return (
    <div className="space-y-1">
      {showLabel && (
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Installment Progress</span>
          <span className="font-medium">
            {paid}/{total} ({percent}%)
          </span>
        </div>
      )}
      <div className={`w-full bg-muted rounded-full ${height}`}>
        <div
          className={`${barColor} rounded-full transition-all ${height}`}
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>
    </div>
  );
};