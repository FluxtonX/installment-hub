// src/features/investor/components/InvestorDetailDialog.tsx

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Mail,
  Phone,
  Calendar,
  TrendingUp,
  Download,
} from "lucide-react";
import {
  type Investor,
  formatPKR,
  getPurchasesForInvestor,
  getInvestorEarnedProfit,
  getInvestorMonthlyProfits,
  formatMonth,
} from "@/lib/localStorage";
import { InvestorFinancialSummary } from "./InvestorFinancialSummary";
import { InvestorTransactionsTable } from "./InvestorTransactionsTable";
import { ROIIndicator } from "./ROIIndicator";

interface Props {
  investor: Investor | null;
  open: boolean;
  onClose: () => void;
}

// ─── Profit Status Block ──────────────────────────────────────────────────────
const ProfitStatusBlock = ({ investor }: { investor: Investor }) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const profitDateStr =
    investor.profitDate ||
    (() => {
      const d = new Date(investor.date);
      d.setDate(d.getDate() + 30);
      return d.toISOString().split("T")[0];
    })();

  const profitDate = new Date(profitDateStr);
  profitDate.setHours(0, 0, 0, 0);

  const daysRemaining = Math.max(
    0,
    Math.ceil((profitDate.getTime() - today.getTime()) / 86400000)
  );
  const unlocked = today >= profitDate;

  return (
    <div className="bg-muted/50 rounded-lg p-3">
      <p className="text-xs font-semibold text-muted-foreground mb-2">
        Profit Status
      </p>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">
            {unlocked
              ? "Profit Active"
              : `Activates in ${daysRemaining} day(s)`}
          </p>
          <p className="text-xs text-muted-foreground">
            Profit Date: {profitDateStr}
          </p>
        </div>
        <Badge
          className={unlocked ? "bg-emerald-500 text-white" : ""}
          variant={unlocked ? "default" : "secondary"}
        >
          {unlocked ? "Active" : "Pending"}
        </Badge>
      </div>
      {!unlocked && (
        <Progress
          value={Math.min(100, Math.max(0, 100 - (daysRemaining / 30) * 100))}
          className="h-1.5 mt-2"
        />
      )}
    </div>
  );
};

// ─── Main Dialog ──────────────────────────────────────────────────────────────
export const InvestorDetailDialog = ({ investor, open, onClose }: Props) => {
  if (!investor) return null;

  const linkedPurchases = getPurchasesForInvestor(investor.id);
  const monthlyProfits = getInvestorMonthlyProfits(investor.id, 6);
  const earned = getInvestorEarnedProfit(investor.id);

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Investor Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto flex-1 pr-2">

          {/* Avatar + Name */}
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl shrink-0">
              {investor.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold truncate">{investor.name}</h3>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <Badge
                  variant={
                    investor.status === "active" ? "default" : "secondary"
                  }
                >
                  {investor.status}
                </Badge>
                <ROIIndicator capital={investor.amount} profit={earned} />
              </div>
            </div>
          </div>

          <Separator />

          {/* Contact Info */}
          <div className="grid grid-cols-2 gap-3">
            {investor.email && (
              <div className="flex items-start gap-2">
                <Mail className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm font-medium truncate">{investor.email}</p>
                </div>
              </div>
            )}
            {investor.phone && (
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="text-sm font-medium">{investor.phone}</p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Joined</p>
                <p className="text-sm font-medium">{investor.date}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Invested</p>
                <p className="text-sm font-bold text-emerald-500">
                  {formatPKR(investor.amount)}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* All 8 Financial Metrics */}
          <InvestorFinancialSummary investor={investor} />

          <Separator />

          {/* Profit Activation Status */}
          <ProfitStatusBlock investor={investor} />

          {/* Receipt */}
          {investor.receipt && (
            <>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-semibold">
                  Receipt
                </p>
                {investor.receipt.startsWith("data:image") && (
                  <img
                    src={investor.receipt}
                    alt="Receipt"
                    className="max-w-full h-auto rounded border max-h-40 object-contain mb-2"
                  />
                )}
                <a
                  href={investor.receipt}
                  download={`receipt-${investor.name}.${
                    investor.receipt.startsWith("data:image") ? "png" : "pdf"
                  }`}
                >
                  <Button variant="outline" size="sm" className="gap-1">
                    <Download className="h-3 w-3" />
                    Download Receipt
                  </Button>
                </a>
              </div>
            </>
          )}

          {/* Agreement */}
          {investor.agreementFile && (
            <>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-semibold">
                  Agreement
                </p>
                {investor.agreementFile.startsWith("data:image") && (
                  <img
                    src={investor.agreementFile}
                    alt="Agreement"
                    className="max-w-full h-auto rounded border max-h-40 object-contain mb-2"
                  />
                )}
                <a
                  href={investor.agreementFile}
                  download={`agreement-${investor.name}.${
                    investor.agreementFile.startsWith("data:image")
                      ? "png"
                      : "pdf"
                  }`}
                >
                  <Button variant="outline" size="sm" className="gap-1">
                    <Download className="h-3 w-3" />
                    Download Agreement
                  </Button>
                </a>
              </div>
            </>
          )}

          {/* Monthly Profit Breakdown */}
          {monthlyProfits.length > 0 && (
            <>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-semibold">
                  Monthly Profit Breakdown
                </p>
                <div className="space-y-1.5 max-h-44 overflow-y-auto">
                  {monthlyProfits.map((mp) => (
                    <div
                      key={mp.month}
                      className="flex justify-between items-center bg-muted/30 px-3 py-2 rounded-lg"
                    >
                      <div>
                        <p className="text-sm font-medium">
                          {formatMonth(mp.month)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {mp.purchaseCount} purchases
                        </p>
                      </div>
                      <p className="font-semibold text-emerald-500 text-sm">
                        {formatPKR(mp.profit)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <Separator />

          {/* Transaction History */}
          <InvestorTransactionsTable
            investorId={investor.id}
            investorName={investor.name}
          />

          {/* Linked EMI Purchases */}
          {linkedPurchases.length > 0 && (
            <>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-semibold">
                  Linked Purchases ({linkedPurchases.length})
                </p>
                <div className="space-y-1.5 max-h-44 overflow-y-auto">
                  {linkedPurchases.map((p) => (
                    <div
                      key={p.id}
                      className="flex justify-between items-center bg-muted/30 px-3 py-2 rounded-lg"
                    >
                      <div>
                        <p className="text-sm font-medium">{p.customerName}</p>
                        <p className="text-xs text-muted-foreground">
                          {p.itemName} • {p.date}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold">
                          {formatPKR(p.sellingPrice)}
                        </p>
                        <Badge
                          variant={
                            p.status === "active" ? "default" : "secondary"
                          }
                          className="text-[10px]"
                        >
                          {p.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Notes */}
          {investor.notes && (
            <>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-1">Notes</p>
                <p className="text-sm">{investor.notes}</p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};