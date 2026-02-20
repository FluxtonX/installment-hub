// src/features/investor/components/InvestorTransactionsTable.tsx

import {
  Download,
  RefreshCw,
  ArrowUpCircle,
  ArrowDownCircle,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPKR, getTransactionsForInvestor } from "@/lib/localStorage";

interface Props {
  investorId: string;
  investorName: string;
}

const txIcon = (type: string) => {
  if (type === "reinvest") return <RefreshCw className="h-3 w-3 text-violet-500" />;
  if (type === "increase") return <ArrowUpCircle className="h-3 w-3 text-emerald-500" />;
  if (type === "decrease") return <ArrowDownCircle className="h-3 w-3 text-red-500" />;
  if (type === "withdraw") return <Wallet className="h-3 w-3 text-amber-500" />;
  return null;
};

const txLabel = (t: { type: string; withdrawType?: string }) => {
  if (t.type === "withdraw") return `Withdraw (${t.withdrawType || "custom"})`;
  return t.type.charAt(0).toUpperCase() + t.type.slice(1);
};

const isDebit = (type: string) => type === "decrease" || type === "withdraw";

export const InvestorTransactionsTable = ({ investorId, investorName }: Props) => {
  const transactions = getTransactionsForInvestor(investorId);

  const printReceipt = (t: any) => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><title>Receipt</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; }
        h2 { border-bottom: 2px solid #000; padding-bottom: 10px; }
        .row { display: flex; justify-content: space-between; margin: 10px 0; padding: 10px; background: #f5f5f5; border-radius: 4px; }
        .highlight { background: #e8f5e9; font-weight: bold; font-size: 18px; }
        button { margin-top: 20px; padding: 10px 20px; background: #000; color: #fff; border: none; cursor: pointer; border-radius: 4px; }
        @media print { button { display: none; } }
      </style></head>
      <body>
        <h2>Transaction Receipt</h2>
        <p style="color:#666">Date: ${t.date} &nbsp;|&nbsp; ID: ${t.id}</p>
        <div class="row"><span>Investor:</span><span>${investorName}</span></div>
        <div class="row"><span>Type:</span><span>${txLabel(t)}</span></div>
        <div class="row highlight"><span>Amount:</span><span>PKR ${t.amount.toLocaleString()}</span></div>
        ${t.notes ? `<div class="row"><span>Notes:</span><span>${t.notes}</span></div>` : ""}
        ${
          t.receipt
            ? `<div style="margin-top:16px"><p><strong>Attached Receipt:</strong></p>
               <img src="${t.receipt}" style="max-width:100%;border:1px solid #ddd;border-radius:4px" /></div>`
            : ""
        }
        <button onclick="window.print()">Print Receipt</button>
      </body></html>`);
    win.document.close();
  };

  if (transactions.length === 0) {
    return (
      <div>
        <p className="text-xs text-muted-foreground mb-2 font-semibold">
          Transaction History
        </p>
        <p className="text-sm text-muted-foreground text-center py-3">
          No transactions yet
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs text-muted-foreground mb-2 font-semibold">
        Transaction History ({transactions.length})
      </p>
      <div className="space-y-2 max-h-56 overflow-y-auto">
        {[...transactions].reverse().map((t) => (
          <div
            key={t.id}
            className="flex justify-between items-center text-sm border-b border-border pb-2 last:border-0"
          >
            <div className="flex items-start gap-2">
              <div className="mt-0.5">{txIcon(t.type)}</div>
              <div>
                <p className="font-medium">{txLabel(t)}</p>
                <p className="text-xs text-muted-foreground">
                  {t.date}
                  {t.notes && ` • ${t.notes}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="text-right">
                <p
                  className={`font-semibold text-sm ${
                    isDebit(t.type) ? "text-red-500" : "text-emerald-500"
                  }`}
                >
                  {isDebit(t.type) ? "-" : "+"}
                  {formatPKR(t.amount)}
                </p>
                {t.receipt && (
                  <Badge variant="outline" className="text-[9px] px-1 py-0">
                    Receipt
                  </Badge>
                )}
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6"
                onClick={() => printReceipt(t)}
              >
                <Download className="h-3 w-3" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};