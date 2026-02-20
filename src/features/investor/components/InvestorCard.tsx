// src/features/investor/components/InvestorCard.tsx

import { format } from "date-fns";
import {
  Download,
  MoreHorizontal,
  Eye,
  Pencil,
  Wallet,
  RefreshCw,
  ArrowUpCircle,
  ArrowDownCircle,
  Trash2,
} from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  type Investor,
  formatPKR,
  getInvestorEarnedProfit,
  getTransactionsForInvestor,
} from "@/lib/localStorage";
import { ROIIndicator } from "./ROIIndicator";
import type { TxType } from "./TransactionDialogs";

interface Props {
  investor: Investor;
  onView: (inv: Investor) => void;
  onEdit: (inv: Investor) => void;
  onTransaction: (inv: Investor, type: TxType) => void;
  onToggleStatus: (inv: Investor) => void;
  onDelete: (id: string) => void;
}

const getDaysStatus = (inv: Investor) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const profitDateStr =
    inv.profitDate ||
    (() => {
      const d = new Date(inv.date);
      d.setDate(d.getDate() + 30);
      return d.toISOString().split("T")[0];
    })();
  const profitDate = new Date(profitDateStr);
  profitDate.setHours(0, 0, 0, 0);
  const daysRemaining = Math.max(
    0,
    Math.ceil((profitDate.getTime() - today.getTime()) / 86400000)
  );
  return { unlocked: today >= profitDate, daysRemaining, profitDateStr };
};

const getLastWithdrawal = (investorId: string) => {
  const txs = getTransactionsForInvestor(investorId)
    .filter((t) => t.type === "withdraw")
    .sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  return txs[0] || null;
};

export const InvestorCard = ({
  investor: inv,
  onView,
  onEdit,
  onTransaction,
  onToggleStatus,
  onDelete,
}: Props) => {
  const ds = getDaysStatus(inv);
  const lastWithdraw = getLastWithdrawal(inv.id);
  const earned = getInvestorEarnedProfit(inv.id);

  return (
    <TableRow>
      {/* Name + Email */}
      <TableCell>
        <div>
          <p className="font-medium">{inv.name}</p>
          <p className="text-xs text-muted-foreground">{inv.email || "—"}</p>
        </div>
      </TableCell>

      {/* Phone */}
      <TableCell className="text-muted-foreground text-sm">
        {inv.phone || "—"}
      </TableCell>

      {/* Amount */}
      <TableCell className="font-semibold text-emerald-500">
        {formatPKR(inv.amount)}
      </TableCell>

      {/* ROI */}
      <TableCell>
        <ROIIndicator capital={inv.amount} profit={earned} />
      </TableCell>

      {/* Profit Status */}
      <TableCell>
        <Badge
          className={
            ds.unlocked ? "bg-emerald-500 text-white text-[10px]" : "text-[10px]"
          }
          variant={ds.unlocked ? "default" : "secondary"}
        >
          {ds.unlocked ? "Active" : "Pending"}
        </Badge>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          {ds.profitDateStr}
        </p>
      </TableCell>

      {/* Status */}
      <TableCell>
        <Badge variant={inv.status === "active" ? "default" : "secondary"}>
          {inv.status}
        </Badge>
      </TableCell>

      {/* Receipt */}
      <TableCell>
        {inv.receipt ? (
          <a
            href={inv.receipt}
            download={`receipt-${inv.name}.${
              inv.receipt.startsWith("data:image") ? "png" : "pdf"
            }`}
          >
            <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
              <Download className="h-3 w-3" />
              Receipt
            </Button>
          </a>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </TableCell>

      {/* Agreement */}
      <TableCell>
        {inv.agreementFile ? (
          <a
            href={inv.agreementFile}
            download={`agreement-${inv.name}.${
              inv.agreementFile.startsWith("data:image") ? "png" : "pdf"
            }`}
          >
            <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
              <Download className="h-3 w-3" />
              Agreement
            </Button>
          </a>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </TableCell>

      {/* Last Withdrawal */}
      <TableCell>
        {lastWithdraw ? (
          <div>
            <p className="text-xs font-medium">
              {formatPKR(lastWithdraw.amount)}
            </p>
            <p className="text-xs text-muted-foreground">
              {format(new Date(lastWithdraw.date), "MMM yyyy")}
              {lastWithdraw.withdrawType === "full" && (
                <Badge
                  variant="secondary"
                  className="ml-1 text-[9px] px-1 py-0"
                >
                  Full
                </Badge>
              )}
            </p>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </TableCell>

      {/* Actions */}
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onView(inv)}>
              <Eye className="mr-2 h-4 w-4" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(inv)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onTransaction(inv, "withdraw")}>
              <Wallet className="mr-2 h-4 w-4" />
              Withdraw Profit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onTransaction(inv, "reinvest")}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Reinvest Profit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onTransaction(inv, "increase")}>
              <ArrowUpCircle className="mr-2 h-4 w-4" />
              Increase Investment
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onTransaction(inv, "decrease")}>
              <ArrowDownCircle className="mr-2 h-4 w-4" />
              Decrease Investment
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onToggleStatus(inv)}>
              {inv.status === "active" ? "Deactivate" : "Activate"}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => onDelete(inv.id)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
};