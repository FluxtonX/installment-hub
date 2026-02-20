// src/features/emi/components/EMIDetailDialog.tsx

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Mail,
  Phone,
  Calendar,
  Smartphone,
  Download,
  MapPin,
  CreditCard,
  MessageCircle,
  UserCheck,
} from "lucide-react";
import { type EMIPurchase, formatPKR } from "@/lib/localStorage";
import { ProfitBreakdown } from "./ProfitBreakdown";
import { InstallmentSchedule } from "./InstallmentSchedule";
import { PaymentProgressBar } from "./PaymentProgressBar";

interface Props {
  purchase: EMIPurchase | null;
  open: boolean;
  onClose: () => void;
}

export const EMIDetailDialog = ({ purchase: p, open, onClose }: Props) => {
  if (!p) return null;

  const totalPaid =
    p.advancePayment + p.monthlyInstallment * p.paidInstallments;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Purchase Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 overflow-y-auto flex-1 pr-2">

          {/* ── Header ── */}
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">
              {p.customerName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold truncate">{p.customerName}</h3>
              <div className="flex items-center gap-2 flex-wrap mt-1">
                <Badge
                  variant={
                    p.status === "active"
                      ? "default"
                      : p.status === "completed"
                      ? "secondary"
                      : "destructive"
                  }
                >
                  {p.status}
                </Badge>
                <span className="text-xs text-muted-foreground">{p.date}</span>
              </div>
            </div>
          </div>

          <Separator />

          {/* ── Customer Info ── */}
          <div className="grid grid-cols-2 gap-3">
            {p.customerEmail && (
              <div className="flex items-start gap-2">
                <Mail className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm font-medium truncate">
                    {p.customerEmail}
                  </p>
                </div>
              </div>
            )}
            {p.customerPhone && (
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="text-sm font-medium">{p.customerPhone}</p>
                </div>
              </div>
            )}
            {(p as any).customerWhatsapp && (
              <div className="flex items-start gap-2">
                <MessageCircle className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">WhatsApp</p>
                  <p className="text-sm font-medium">
                    {(p as any).customerWhatsapp}
                  </p>
                </div>
              </div>
            )}
            {(p as any).customerCnic && (
              <div className="flex items-start gap-2">
                <CreditCard className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">CNIC</p>
                  <p className="text-sm font-medium">
                    {(p as any).customerCnic}
                  </p>
                </div>
              </div>
            )}
            {(p as any).customerAddress && (
              <div className="flex items-start gap-2 col-span-2">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Address</p>
                  <p className="text-sm font-medium">
                    {(p as any).customerAddress}
                  </p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-2">
              <Smartphone className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Item</p>
                <p className="text-sm font-medium">{p.itemName}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {p.itemCategory}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Purchase Date</p>
                <p className="text-sm font-medium">{p.date}</p>
              </div>
            </div>
          </div>

          {/* ── Witnesses ── */}
          {(p as any).witnesses?.length > 0 && (
            <>
              <Separator />
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <UserCheck className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm font-semibold">
                    Witnesses ({(p as any).witnesses.length})
                  </p>
                </div>
                <div className="space-y-2">
                  {(p as any).witnesses.map((w: any, i: number) => (
                    <div
                      key={i}
                      className="bg-muted/30 rounded-lg p-3 space-y-1"
                    >
                      <p className="text-sm font-medium">
                        {w.name}
                        <span className="text-xs text-muted-foreground ml-2">
                          (Witness {i + 1})
                        </span>
                      </p>
                      {w.cnic && (
                        <p className="text-xs text-muted-foreground">
                          CNIC: {w.cnic}
                        </p>
                      )}
                      {w.phone && (
                        <p className="text-xs text-muted-foreground">
                          Phone: {w.phone}
                        </p>
                      )}
                      {w.address && (
                        <p className="text-xs text-muted-foreground">
                          Address: {w.address}
                        </p>
                      )}
                      {w.agreementFile && (
                        <div className="mt-1.5">
                          <p className="text-xs text-muted-foreground mb-1 font-medium">
                            Witness Agreement:
                          </p>
                          {w.agreementFile.startsWith("data:image") ? (
                            <img
                              src={w.agreementFile}
                              alt="Witness Agreement"
                              className="h-16 w-auto rounded border object-contain"
                            />
                          ) : (
                            <p className="text-xs text-emerald-500">
                              ✓ PDF uploaded
                            </p>
                          )}
                          <a
                            href={w.agreementFile}
                            download={`witness-${i + 1}-agreement-${
                              w.name || "unknown"
                            }.${
                              w.agreementFile.startsWith("data:image")
                                ? "png"
                                : "pdf"
                            }`}
                            className="inline-block mt-1"
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-6 text-xs gap-1"
                            >
                              <Download className="h-3 w-3" />
                              Download
                            </Button>
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <Separator />

          {/* ── Payment Progress Bar ── */}
          <PaymentProgressBar paid={p.paidInstallments} total={p.installmentMonths} />

          {/* ── Summary Cards ── */}
          <div className="grid grid-cols-3 gap-3">
            <Card>
              <CardContent className="p-3 text-center">
                <p className="text-base font-bold">
                  {formatPKR(p.sellingPrice)}
                </p>
                <p className="text-[10px] text-muted-foreground">Total</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 text-center">
                <p className="text-base font-bold text-emerald-500">
                  {formatPKR(totalPaid)}
                </p>
                <p className="text-[10px] text-muted-foreground">Paid</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 text-center">
                <p className="text-base font-bold text-amber-500">
                  {formatPKR(p.remainingAmount)}
                </p>
                <p className="text-[10px] text-muted-foreground">Remaining</p>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* ── Profit Breakdown (all 8 metrics) ── */}
          <ProfitBreakdown purchase={p} showRealized={true} />

          <Separator />

          {/* ── Installment Schedule ── */}
          <InstallmentSchedule purchase={p} />

          {/* ── Receipt ── */}
          {p.receipt && (
            <>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-semibold">
                  Receipt
                </p>
                {p.receipt.startsWith("data:image") && (
                  <img
                    src={p.receipt}
                    alt="Receipt"
                    className="max-w-full h-auto rounded border max-h-40 object-contain mb-2"
                  />
                )}
                <a
                  href={p.receipt}
                  download={`receipt-${p.customerName}.${
                    p.receipt.startsWith("data:image") ? "png" : "pdf"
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

          {/* ── Payment History ── */}
          {p.installmentReceipts && p.installmentReceipts.length > 0 && (
            <>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-semibold">
                  Payment History ({p.installmentReceipts.length})
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {[...p.installmentReceipts].reverse().map((r, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center text-sm border-b border-border pb-2 last:border-0"
                    >
                      <div>
                        <p className="font-medium">{formatPKR(r.amount)}</p>
                        <p className="text-xs text-muted-foreground">
                          {r.date}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge
                          variant={r.type === "full" ? "default" : "secondary"}
                          className="text-[9px]"
                        >
                          {r.type === "full" ? "Paid" : "Partial"}
                        </Badge>
                        {r.receipt && (
                          <a
                            href={r.receipt}
                            download={`payment-${
                              p.installmentReceipts!.length - idx
                            }-${p.customerName}.${
                              r.receipt.startsWith("data:image") ? "png" : "pdf"
                            }`}
                          >
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                            >
                              <Download className="h-3 w-3" />
                            </Button>
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── Agreement ── */}
          {p.agreementFile && (
            <>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-semibold">
                  Agreement
                </p>
                {p.agreementFile.startsWith("data:image") && (
                  <img
                    src={p.agreementFile}
                    alt="Agreement"
                    className="max-w-full h-auto rounded border max-h-40 object-contain mb-2"
                  />
                )}
                <a
                  href={p.agreementFile}
                  download={`agreement-${p.customerName}.${
                    p.agreementFile.startsWith("data:image") ? "png" : "pdf"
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
        </div>
      </DialogContent>
    </Dialog>
  );
};