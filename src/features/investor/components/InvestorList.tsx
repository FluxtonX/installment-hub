// src/features/investor/components/InvestorList.tsx

import { Search, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { type Investor } from "@/lib/localStorage";
import { InvestorCard } from "./InvestorCard";
import type { TxType } from "./TransactionDialogs";

interface Props {
  investors: Investor[];
  search: string;
  onSearchChange: (v: string) => void;
  onView: (inv: Investor) => void;
  onEdit: (inv: Investor) => void;
  onTransaction: (inv: Investor, type: TxType) => void;
  onToggleStatus: (inv: Investor) => void;
  onDelete: (id: string) => void;
}

export const InvestorList = ({
  investors,
  search,
  onSearchChange,
  onView,
  onEdit,
  onTransaction,
  onToggleStatus,
  onDelete,
}: Props) => (
  <Card className="card-shadow">
    <CardHeader className="flex flex-row items-center justify-between">
      <CardTitle className="text-lg">All Investors</CardTitle>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search investors..."
          className="pl-9 w-60"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
    </CardHeader>
    <CardContent>
      {investors.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <TrendingUp className="mx-auto h-10 w-10 mb-3 opacity-40" />
          <p className="font-medium">No investors found</p>
          <p className="text-sm">
            {search
              ? "Try adjusting your search"
              : 'Click "Add Investor" to get started'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>ROI</TableHead>
                <TableHead>Profit Status</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Receipt</TableHead>
                <TableHead>Agreement</TableHead>
                <TableHead>Last Withdrawal</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {investors.map((inv) => (
                <InvestorCard
                  key={inv.id}
                  investor={inv}
                  onView={onView}
                  onEdit={onEdit}
                  onTransaction={onTransaction}
                  onToggleStatus={onToggleStatus}
                  onDelete={onDelete}
                />
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </CardContent>
  </Card>
);