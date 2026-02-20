export interface CashTransaction {
  id: string;
  type: "investment" | "purchase_cost" | "advance" | "installment" | "investor_withdraw" | "platform_withdraw";
  amount: number;
  date: string;
  referenceId?: string; // investorId or purchaseId
  notes?: string;
}

const CASH_LEDGER_KEY = "mobipay_cash_ledger";

export function getCashTransactions(): CashTransaction[] {
  try {
    const data = localStorage.getItem(CASH_LEDGER_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export function addCashTransaction(tx: Omit<CashTransaction, "id">): CashTransaction {
  const txs = getCashTransactions();
  const newTx = { ...tx, id: crypto.randomUUID() };
  txs.push(newTx);
  localStorage.setItem(CASH_LEDGER_KEY, JSON.stringify(txs));
  return newTx;
}

// Cash Balance = inflows - outflows
export function getCashBalance(): number {
  const txs = getCashTransactions();
  return txs.reduce((sum, tx) => {
    const inflow = ["investment", "advance", "installment"].includes(tx.type);
    return inflow ? sum + tx.amount : sum - tx.amount;
  }, 0);
}

// Cash breakdown for display
export function getCashBreakdown() {
  const txs = getCashTransactions();
  const totalInvestments = txs.filter(t => t.type === "investment").reduce((s, t) => s + t.amount, 0);
  const totalAdvances = txs.filter(t => t.type === "advance").reduce((s, t) => s + t.amount, 0);
  const totalInstallments = txs.filter(t => t.type === "installment").reduce((s, t) => s + t.amount, 0);
  const totalPurchaseCosts = txs.filter(t => t.type === "purchase_cost").reduce((s, t) => s + t.amount, 0);
  const totalInvestorWithdrawals = txs.filter(t => t.type === "investor_withdraw").reduce((s, t) => s + t.amount, 0);
  const totalPlatformWithdrawals = txs.filter(t => t.type === "platform_withdraw").reduce((s, t) => s + t.amount, 0);

  return {
    inflows: { investments: totalInvestments, advances: totalAdvances, installments: totalInstallments },
    outflows: { purchaseCosts: totalPurchaseCosts, investorWithdrawals: totalInvestorWithdrawals, platformWithdrawals: totalPlatformWithdrawals },
    balance: totalInvestments + totalAdvances + totalInstallments - totalPurchaseCosts - totalInvestorWithdrawals - totalPlatformWithdrawals,
  };
}