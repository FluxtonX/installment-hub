interface Props {
  capital: number;
  profit: number;
  showBar?: boolean;
}

export const ROIIndicator = ({ capital, profit, showBar = false }: Props) => {
  const roi = capital > 0 ? ((profit / capital) * 100).toFixed(1) : "0.0";
  const roiNum = parseFloat(roi);

  const color = roiNum >= 10
    ? "bg-emerald-100 text-emerald-700"
    : roiNum >= 5
    ? "bg-amber-100 text-amber-700"
    : "bg-muted text-muted-foreground";

  return (
    <div className="space-y-1">
      <div className={`inline-flex items-center text-xs font-bold px-2 py-0.5 rounded-full ${color}`}>
        ROI {roi}%
      </div>
      {showBar && (
        <div className="w-full bg-muted rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all ${roiNum >= 10 ? 'bg-emerald-500' : roiNum >= 5 ? 'bg-amber-500' : 'bg-muted-foreground'}`}
            style={{ width: `${Math.min(roiNum, 100)}%` }}
          />
        </div>
      )}
    </div>
  );
};