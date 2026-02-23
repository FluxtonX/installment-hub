// src/lib/localStorage.ts

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface Investor {
  id: string;
  name: string;
  phone: string;
  email: string;
  amount: number;          // current total investment (increases when principal recovered)
  initialAmount: number;   // original investment amount
  date: string;
  status: "active" | "inactive";
  notes: string;
  receipt?: string;
  agreementFile?: string;
  profitDate?: string;
}

export interface InvestorTransaction {
  id: string;
  investorId: string;
  type: "initial" | "increase" | "decrease" | "reinvest" | "withdraw" | "principal_recovery";
  amount: number;
  date: string;
  notes?: string;
  receipt?: string;
  withdrawType?: "full" | "custom";
}

export interface EMIPurchase {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerWhatsapp?: string;
  customerCnic?: string;
  customerAddress?: string;
  witnesses?: {
    name: string;
    cnic: string;
    address: string;
    phone: string;
    agreementFile?: string;
  }[];
  itemName: string;
  itemCategory: string;
  fundingSource?: "investor" | "platform";
  costPrice: number;
  markupType: "percentage" | "fixed";
  markupValue: number;
  sellingPrice: number;
  advancePayment: number;
  remainingAmount: number;
  installmentMonths: number;
  monthlyInstallment: number;
  paidInstallments: number;
  investorProfitPercent: number;
  investorId: string;
  date: string;
  status: "active" | "completed" | "overdue";
  receipt?: string;
  agreementFile?: string;
  installmentReceipts?: {
    date: string;
    amount: number;
    receipt?: string;
    type: "full" | "custom";
  }[];
}

export interface PlatformSettings {
  defaultMarkupPercentage: number;
  defaultMarkupFixed: number;
  investorReturnRate: number;
  defaultInvestorProfitPercent: number;
  maxInstallmentMonths: number;
  platformName: string;
  adminEmail: string;
}

export interface MonthlyProfit {
  month: string;
  totalProfit: number;
  investorProfit: number;
  platformProfit: number;
  purchaseCount: number;
}

export interface InvestorMonthlyProfit {
  month: string;
  profit: number;
  purchaseCount: number;
}

// ─── Cash Ledger ──────────────────────────────────────────────────────────────
// Tracks real cash movements for accurate pool management

export interface CashTransaction {
  id: string;
  type:
    | "investment"
    | "purchase_cost"
    | "advance"
    | "installment_principal"
    | "installment_profit"
    | "investor_withdraw"
    | "platform_withdraw";
  amount: number;
  date: string;
  referenceId?: string; // investorId or purchaseId
  notes?: string;
}


export interface PlatformCapital {
  id: string;
  amount: number;
  date: string;
  notes?: string;
  receipt?: string;
}

export interface PlatformExpense {
  id: string;
  amount: number;
  category: "office_rent" | "utilities" | "salaries" | "marketing" | "maintenance" | "other";
  description: string;
  date: string;
  receipt?: string;
}

export interface PlatformWithdrawal {
  id: string;
  amount: number;
  date: string;
  notes?: string;
  receipt?: string;
}


const CASH_LEDGER_KEY = "mobipay_cash_ledger";

export function getCashTransactions(): CashTransaction[] {
  try {
    const data = localStorage.getItem(CASH_LEDGER_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function addCashTransaction(
  tx: Omit<CashTransaction, "id">
): CashTransaction {
  const txs = getCashTransactions();
  const newTx = { ...tx, id: crypto.randomUUID() };
  txs.push(newTx);
  localStorage.setItem(CASH_LEDGER_KEY, JSON.stringify(txs));
  return newTx;
}

// Cash Balance = Available Pool + Realized Profit (investor + platform) - withdrawn profits
export function getCashBalance(): number {
  const availablePool = getAvailablePool();

  const purchases = getPurchases();
  const totalRealizedProfit = purchases.reduce((sum, p) => {
    const totalExpectedProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
    const profitPerInstallment = p.installmentMonths > 0
      ? totalExpectedProfit / p.installmentMonths : 0;
    const paidFullCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
    return sum + profitPerInstallment * paidFullCount;
  }, 0);

  // Only deduct profit that physically LEFT the system (cash withdrawals)
  // Reinvested profit stays in the system as capital — do NOT deduct it
  const txs = getCashTransactions();
  const cashOutflows = txs
    .filter(t => t.type === "investor_withdraw" || t.type === "platform_withdraw")
    .reduce((s, t) => s + t.amount, 0);

  // ✅ Formula: availablePool + all realized profit - only what physically left
  return Math.max(0, availablePool + Math.round(totalRealizedProfit) - cashOutflows);
}


// Cash breakdown for display
export function getCashBreakdown() {
  const availablePool = getAvailablePool();

  const purchases = getPurchases();
  const totalRealizedProfit = purchases.reduce((sum, p) => {
    const totalExpectedProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
    const profitPerInstallment = p.installmentMonths > 0
      ? totalExpectedProfit / p.installmentMonths : 0;
    const paidFullCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
    return sum + Math.round(profitPerInstallment * paidFullCount);
  }, 0);

  const investorRealizedProfit = purchases.reduce((sum, p) => {
    const totalExpectedProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
    const profitPerInstallment = p.installmentMonths > 0
      ? totalExpectedProfit / p.installmentMonths : 0;
    const paidFullCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
    const realized = profitPerInstallment * paidFullCount;
    return sum + Math.round(realized * (p.investorProfitPercent || 50) / 100);
  }, 0);
  const platformRealizedProfit = totalRealizedProfit - investorRealizedProfit;

  const txs = getCashTransactions();
  const investorWithdrawn = txs
    .filter(t => t.type === "investor_withdraw")
    .reduce((s, t) => s + t.amount, 0);
  const platformWithdrawn = txs
    .filter(t => t.type === "platform_withdraw")
    .reduce((s, t) => s + t.amount, 0);

  return {
    availablePool,
    investorProfit: investorRealizedProfit,
    platformProfit: platformRealizedProfit,
    totalRealizedProfit,
    investorWithdrawn,
    platformWithdrawn,
    balance: Math.max(0, availablePool + totalRealizedProfit - investorWithdrawn - platformWithdrawn),
  };
}

// ─── Keys ─────────────────────────────────────────────────────────────────────

const INVESTORS_KEY = "mobipay_investors";
const PURCHASES_KEY = "mobipay_purchases";
const SETTINGS_KEY = "mobipay_settings";
const TRANSACTIONS_KEY = "investor_transactions";
const PLATFORM_CAPITAL_KEY = "mobipay_platform_capital";
const PLATFORM_EXPENSES_KEY = "mobipay_platform_expenses";
const PLATFORM_WITHDRAWALS_KEY = "mobipay_platform_withdrawals";

const defaultSettings: PlatformSettings = {
  defaultMarkupPercentage: 15,
  defaultMarkupFixed: 5000,
  investorReturnRate: 12.5,
  defaultInvestorProfitPercent: 50,
  maxInstallmentMonths: 24,
  platformName: "MobiPay",
  adminEmail: "admin@mobipay.com",
};

// ─── Generic Helpers ──────────────────────────────────────────────────────────

function getItem<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ─── Investor CRUD ────────────────────────────────────────────────────────────

export function getInvestors(): Investor[] {
  return getItem<Investor[]>(INVESTORS_KEY, []);
}

export function addInvestor(investor: Omit<Investor, "id">): Investor {
  const investors = getInvestors();
  const newInvestor: Investor = { ...investor, id: crypto.randomUUID() };
  investors.push(newInvestor);
  setItem(INVESTORS_KEY, investors);
  return newInvestor;
}

export function updateInvestor(id: string, data: Partial<Investor>) {
  const investors = getInvestors();
  const idx = investors.findIndex((i) => i.id === id);
  if (idx !== -1) {
    investors[idx] = { ...investors[idx], ...data };
    setItem(INVESTORS_KEY, investors);
  }
}

export function deleteInvestor(id: string) {
  setItem(INVESTORS_KEY, getInvestors().filter((i) => i.id !== id));
}



// ─── 4. PLATFORM CAPITAL FUNCTIONS ───────────────────────────────────────────

export function getPlatformCapitalEntries(): PlatformCapital[] {
  return getItem<PlatformCapital[]>(PLATFORM_CAPITAL_KEY, []);
}

export function addPlatformCapital(entry: Omit<PlatformCapital, "id">): PlatformCapital {
  const entries = getPlatformCapitalEntries();
  const newEntry = { ...entry, id: crypto.randomUUID() };
  entries.push(newEntry);
  setItem(PLATFORM_CAPITAL_KEY, entries);

  // Adding platform capital increases the available cash in system
  addCashTransaction({
    type: "investment",
    amount: entry.amount,
    date: entry.date,
    notes: `Platform capital added: ${entry.notes || ""}`,
    referenceId: newEntry.id,
  });

  return newEntry;
}

export function deletePlatformCapital(id: string) {
  setItem(PLATFORM_CAPITAL_KEY, getPlatformCapitalEntries().filter(e => e.id !== id));
}

export function getTotalPlatformCapital(): number {
  return getPlatformCapitalEntries().reduce((s, e) => s + e.amount, 0);
}

// ─── 5. PLATFORM EXPENSES FUNCTIONS ──────────────────────────────────────────

export function getPlatformExpenses(): PlatformExpense[] {
  return getItem<PlatformExpense[]>(PLATFORM_EXPENSES_KEY, []);
}

export function addPlatformExpense(expense: Omit<PlatformExpense, "id">): PlatformExpense {
  const expenses = getPlatformExpenses();
  const newExpense = { ...expense, id: crypto.randomUUID() };
  expenses.push(newExpense);
  setItem(PLATFORM_EXPENSES_KEY, expenses);

  // Expense = cash outflow
  addCashTransaction({
    type: "platform_withdraw",
    amount: expense.amount,
    date: expense.date,
    notes: `Expense [${expense.category}]: ${expense.description}`,
    referenceId: newExpense.id,
  });

  return newExpense;
}

export function updatePlatformExpense(id: string, data: Partial<PlatformExpense>) {
  const expenses = getPlatformExpenses();
  const idx = expenses.findIndex(e => e.id === id);
  if (idx !== -1) {
    expenses[idx] = { ...expenses[idx], ...data };
    setItem(PLATFORM_EXPENSES_KEY, expenses);
  }
}

export function deletePlatformExpense(id: string) {
  setItem(PLATFORM_EXPENSES_KEY, getPlatformExpenses().filter(e => e.id !== id));
}

export function getTotalPlatformExpenses(): number {
  return getPlatformExpenses().reduce((s, e) => s + e.amount, 0);
}

export function getPlatformExpensesByCategory(): Record<string, number> {
  const expenses = getPlatformExpenses();
  return expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);
}


// ─── 6. PLATFORM WITHDRAWALS FUNCTIONS ───────────────────────────────────────

export function getPlatformWithdrawals(): PlatformWithdrawal[] {
  return getItem<PlatformWithdrawal[]>(PLATFORM_WITHDRAWALS_KEY, []);
}

export function addPlatformWithdrawal(withdrawal: Omit<PlatformWithdrawal, "id">): PlatformWithdrawal {
  const withdrawals = getPlatformWithdrawals();
  const newWithdrawal = { ...withdrawal, id: crypto.randomUUID() };
  withdrawals.push(newWithdrawal);
  setItem(PLATFORM_WITHDRAWALS_KEY, withdrawals);

  // Withdrawal = cash outflow
  addCashTransaction({
    type: "platform_withdraw",
    amount: withdrawal.amount,
    date: withdrawal.date,
    notes: `Platform profit withdrawal: ${withdrawal.notes || ""}`,
    referenceId: newWithdrawal.id,
  });

  return newWithdrawal;
}

export function deletePlatformWithdrawal(id: string) {
  setItem(PLATFORM_WITHDRAWALS_KEY, getPlatformWithdrawals().filter(w => w.id !== id));
}

export function getTotalPlatformWithdrawals(): number {
  return getPlatformWithdrawals().reduce((s, w) => s + w.amount, 0);
}

// ─── 7. PLATFORM PROFIT CALCULATIONS ─────────────────────────────────────────

// Total realized platform profit from paid installments
export function getTotalRealizedPlatformProfit(): number {
  return getPurchases().reduce((sum, p) => {
    const totalExpectedProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
    const profitPerInstallment = p.installmentMonths > 0
      ? totalExpectedProfit / p.installmentMonths : 0;
    const paidFullCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
    const realized = profitPerInstallment * paidFullCount;

    // Platform-funded purchases: 100% profit goes to platform
    if ((p as any).fundingSource === "platform") {
      return sum + Math.round(realized);
    }
    // Investor-funded: platform gets its share
    const platformPercent = 100 - (p.investorProfitPercent || 50);
    return sum + Math.round(realized * platformPercent / 100);
  }, 0);
}

// Platform net balance = capital added + realized profit - expenses - withdrawals
export function getPlatformNetBalance(): number {
  const totalCapital = getTotalPlatformCapital();
  const realizedProfit = getTotalRealizedPlatformProfit();
  const totalExpenses = getTotalPlatformExpenses();
  const totalWithdrawn = getTotalPlatformWithdrawals();
  return Math.max(0, totalCapital + realizedProfit - totalExpenses - totalWithdrawn);
}


// ─── Purchases CRUD ───────────────────────────────────────────────────────────

export function getPurchases(): EMIPurchase[] {
  return getItem<EMIPurchase[]>(PURCHASES_KEY, []);
}

export function addPurchase(purchase: Omit<EMIPurchase, "id">): EMIPurchase {
  const purchases = getPurchases();
  const newPurchase: EMIPurchase = { ...purchase, id: crypto.randomUUID() };
  purchases.push(newPurchase);
  setItem(PURCHASES_KEY, purchases);
  return newPurchase;
}

export function updatePurchase(id: string, data: Partial<EMIPurchase>) {
  const purchases = getPurchases();
  const idx = purchases.findIndex((p) => p.id === id);
  if (idx !== -1) {
    purchases[idx] = { ...purchases[idx], ...data };
    setItem(PURCHASES_KEY, purchases);
  }
}

export function deletePurchase(id: string) {
  setItem(PURCHASES_KEY, getPurchases().filter((p) => p.id !== id));
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export function getSettings(): PlatformSettings {
  return getItem<PlatformSettings>(SETTINGS_KEY, defaultSettings);
}

export function saveSettings(settings: PlatformSettings) {
  setItem(SETTINGS_KEY, settings);
}

// ─── Investor Transactions ────────────────────────────────────────────────────

export function getTransactions(): InvestorTransaction[] {
  return getItem<InvestorTransaction[]>(TRANSACTIONS_KEY, []);
}

export function addTransaction(
  transaction: Omit<InvestorTransaction, "id">
): InvestorTransaction {
  const transactions = getTransactions();
  const newTx = { ...transaction, id: crypto.randomUUID() };
  transactions.push(newTx);
  setItem(TRANSACTIONS_KEY, transactions);
  return newTx;
}

export function getTransactionsForInvestor(
  investorId: string
): InvestorTransaction[] {
  return getTransactions().filter((t) => t.investorId === investorId);
}

// ─── Pool & Capital Calculations ──────────────────────────────────────────────

/**
 * TOTAL pool = sum of all active investor amounts.
 * `investor.amount` reflects their current capital including recovered principal.
 */
export function getTotalInvestmentPool(): number {
  return getInvestors()
    .filter((i) => i.status === "active")
    .reduce((sum, i) => sum + i.amount, 0);
}

/**
 * AVAILABLE pool = total pool minus capital currently deployed in active purchases.
 *
 * Capital deployed = costPrice - advancePayment (net capital at risk per purchase).
 * Advance is already returned at purchase time (it's a cash inflow) so we subtract it.
 *
 * Additionally, principal already recovered from paid installments reduces deployment:
 *   principalRecoveredSoFar = (paidInstallments / totalInstallments) × totalPrincipal
 *   totalPrincipal = costPrice - advancePayment  (the portion financed via pool capital)
 */
export function getAvailablePool(): number {
  const investorPool = getTotalInvestmentPool();       // sum of investor.amount
  const platformPool = getTotalPlatformCapital();      // sum of platform capital added

  const totalPool = investorPool + platformPool;

  const netDeployed = getPurchases()
    .filter(p => p.status !== "completed")
    .reduce((sum, p) => {
      const totalPrincipal = p.costPrice - p.advancePayment;
      const principalPerInstallment = p.installmentMonths > 0
        ? totalPrincipal / p.installmentMonths : 0;
      const paidFullCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
      const recoveredPrincipal = principalPerInstallment * paidFullCount;
      const netAtRisk = Math.max(0, totalPrincipal - recoveredPrincipal);
      return sum + netAtRisk;
    }, 0);

  // Also deduct platform expenses and withdrawals from available pool
  const platformOutflows = getTotalPlatformExpenses() + getTotalPlatformWithdrawals();

  return Math.max(0, totalPool - netDeployed - platformOutflows);
}


/**
 * ALLOCATED capital = total pool minus available pool.
 * = capital still at risk across all active purchases.
 */
export function getAllocatedCapital(): number {
  return Math.max(0, getTotalInvestmentPool() - getAvailablePool());
}

// ─── Principal Recovery on Installment Payment ───────────────────────────────

/**
 * Called from EMIPayDialog whenever a FULL installment is recorded.
 *
 * On each full installment paid:
 *   1. Calculate principalPerInstallment = (costPrice - advance) / totalMonths
 *   2. Distribute that principal back to investors proportionally
 *      (increases investor.amount for each active investor)
 *   3. Record a cash ledger entry for the principal and profit portions
 *
 * Advance payments: treated as pure principal recovery at purchase time
 *   (handled in addPurchase flow — no profit, just capital returned).
 */
export function recordInstallmentPrincipalRecovery(
  purchase: EMIPurchase,
  paymentDate: string
): void {
  const investors = getInvestors();
  const activeInvestors = investors.filter((i) => i.status === "active");
  const totalActivePool = activeInvestors.reduce((s, i) => s + i.amount, 0);

  if (totalActivePool === 0) return;

  const totalPrincipal = purchase.costPrice - purchase.advancePayment;
  const principalPerInstallment =
    purchase.installmentMonths > 0
      ? totalPrincipal / purchase.installmentMonths
      : 0;

  const totalExpectedProfit =
    purchase.sellingPrice - (purchase.costPrice - purchase.advancePayment);
  const profitPerInstallment =
    purchase.installmentMonths > 0
      ? totalExpectedProfit / purchase.installmentMonths
      : 0;

  if (principalPerInstallment <= 0) return;

  // Determine participating investors
  const participatingInvestors =
    purchase.investorId === "auto" || !purchase.investorId
      ? activeInvestors
      : activeInvestors.filter((i) => i.id === purchase.investorId);

  const participatingPool = participatingInvestors.reduce(
    (s, i) => s + i.amount,
    0
  );
  if (participatingPool === 0) return;

  // Record audit trail per investor — NO amount change on investor
  participatingInvestors.forEach((investor) => {
    const share = investor.amount / participatingPool;
    const principalShare = Math.round(principalPerInstallment * share);
    if (principalShare <= 0) return;

    // Audit trail only — does NOT increase investor.amount
    addTransaction({
      investorId: investor.id,
      type: "principal_recovery",
      amount: principalShare,
      date: paymentDate,
      notes: `Principal recovery: ${purchase.customerName} – ${purchase.itemName}`,
    });
  });

  // Cash ledger entries
  addCashTransaction({
    type: "installment_principal",
    amount: Math.round(principalPerInstallment),
    date: paymentDate,
    referenceId: purchase.id,
    notes: `Principal: ${purchase.customerName}`,
  });

  addCashTransaction({
    type: "installment_profit",
    amount: Math.round(profitPerInstallment),
    date: paymentDate,
    referenceId: purchase.id,
    notes: `Profit: ${purchase.customerName}`,
  });
}

// ─── Investor Capital Actions ─────────────────────────────────────────────────

export function reinvestProfit(
  investorId: string,
  amount: number,
  receipt?: string
) {
  const investors = getInvestors();
  const investor = investors.find((i) => i.id === investorId);
  if (!investor) return;

  updateInvestor(investorId, { amount: investor.amount + amount });
  addTransaction({
    investorId,
    type: "reinvest",
    amount,
    date: new Date().toISOString().split("T")[0],
    receipt,
  });
}

export function increaseInvestment(
  investorId: string,
  amount: number,
  notes?: string,
  receipt?: string
) {
  const investors = getInvestors();
  const investor = investors.find((i) => i.id === investorId);
  if (!investor) return;

  updateInvestor(investorId, { amount: investor.amount + amount });
  addTransaction({
    investorId,
    type: "increase",
    amount,
    date: new Date().toISOString().split("T")[0],
    notes,
    receipt,
  });

  // Record in cash ledger as new investment inflow
  addCashTransaction({
    type: "investment",
    amount,
    date: new Date().toISOString().split("T")[0],
    referenceId: investorId,
    notes: `Capital increase: ${investor.name}`,
  });
}

export function decreaseInvestment(
  investorId: string,
  amount: number,
  notes?: string,
  receipt?: string
) {
  const investors = getInvestors();
  const investor = investors.find((i) => i.id === investorId);
  if (!investor) return;

  if (investor.amount < amount) {
    throw new Error("Cannot decrease more than current investment");
  }

  updateInvestor(investorId, { amount: investor.amount - amount });
  addTransaction({
    investorId,
    type: "decrease",
    amount,
    date: new Date().toISOString().split("T")[0],
    notes,
    receipt,
  });
}

export function withdrawProfit(
  investorId: string,
  amount: number,
  withdrawType: "full" | "custom",
  date: string,
  notes?: string,
  receipt?: string
) {
  if (withdrawType === "full") {
    updateInvestor(investorId, { profitDate: date });
  }

  addTransaction({
    investorId,
    type: "withdraw",
    amount,
    date,
    notes,
    receipt,
    withdrawType,
  });

  addCashTransaction({
    type: "investor_withdraw",
    amount,
    date,
    referenceId: investorId,
    notes: `Profit withdrawal (${withdrawType})`,
  });
}

export function hasFullWithdrawalInMonth(
  investorId: string,
  month: string
): boolean {
  return getTransactionsForInvestor(investorId).some(
    (t) =>
      t.type === "withdraw" &&
      t.withdrawType === "full" &&
      t.date.startsWith(month)
  );
}

export function getMonthlyWithdrawals(
  investorId: string,
  month: string
): number {
  return getTransactionsForInvestor(investorId)
    .filter((t) => t.type === "withdraw" && t.date.startsWith(month))
    .reduce((sum, t) => sum + t.amount, 0);
}

// ─── Profit Calculations ──────────────────────────────────────────────────────

export function formatPKR(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function calculateSellingPrice(
  costPrice: number,
  markupType: "percentage" | "fixed",
  markupValue: number,
  advancePayment = 0
): number {
  const base = costPrice - advancePayment;
  if (markupType === "percentage") {
    return Math.round(base * (1 + markupValue / 100));
  }
  return base + markupValue;
}

export function calculateMonthlyInstallment(
  remainingAmount: number,
  months: number
): number {
  return months > 0 ? Math.round(remainingAmount / months) : 0;
}

export function getTotalProfit(): number {
  return getPurchases().reduce(
    (sum, p) =>
      sum + (p.sellingPrice - (p.costPrice - p.advancePayment)),
    0
  );
}

export function getTotalInvestorProfit(): number {
  return getPurchases().reduce((sum, p) => {
    const profit = p.sellingPrice - (p.costPrice - p.advancePayment);
    return sum + Math.round((profit * (p.investorProfitPercent || 50)) / 100);
  }, 0);
}

export function getTotalPlatformProfit(): number {
  return getTotalProfit() - getTotalInvestorProfit();
}

export function getInvestorProfitForPurchase(purchase: EMIPurchase): number {
  const profit =
    purchase.sellingPrice - (purchase.costPrice - purchase.advancePayment);
  return Math.round((profit * (purchase.investorProfitPercent || 50)) / 100);
}

// ─── Investor Earned Profit ───────────────────────────────────────────────────
// Only counts profit from PAID installment receipts (type === "full").
// Withdrawals and reinvestments are deducted so balance = what can still be withdrawn.

export function getInvestorEarnedProfit(investorId: string): number {
  const purchases = getPurchases();
  const investors = getInvestors();
  const activeInvestors = investors.filter((i) => i.status === "active");
  const totalActiveInvestment = activeInvestors.reduce(
    (s, i) => s + i.amount,
    0
  );
  const investor = investors.find((i) => i.id === investorId);
  if (!investor) return 0;

  const grossRealizedProfit = purchases.reduce((sum, p) => {
    const totalExpectedProfit =
      p.sellingPrice - (p.costPrice - p.advancePayment);
    const profitPerInstallment =
      p.installmentMonths > 0
        ? totalExpectedProfit / p.installmentMonths
        : 0;

    const paidFullCount = (p.installmentReceipts || []).filter(
      (r) => r.type === "full"
    ).length;
    const realizedProfit = profitPerInstallment * paidFullCount;
    const investorRealizedProfit = Math.round(
      (realizedProfit * (p.investorProfitPercent || 50)) / 100
    );

    if (p.investorId === investorId) {
      return sum + investorRealizedProfit;
    }
    if (p.investorId === "auto" || !p.investorId) {
      if (totalActiveInvestment === 0) return sum;
      const share = investor.amount / totalActiveInvestment;
      return sum + Math.round(investorRealizedProfit * share);
    }
    return sum;
  }, 0);

  // Deduct already withdrawn or reinvested profit
  const deducted = getTransactions()
    .filter(
      (t) =>
        t.investorId === investorId &&
        (t.type === "withdraw" || t.type === "reinvest")
    )
    .reduce((sum, t) => sum + t.amount, 0);

  return Math.max(0, grossRealizedProfit - deducted);
}

// ─── Investor Capital Deployed ────────────────────────────────────────────────
// Capital still at risk = (costPrice - advance) minus recovered principal so far.

export function getInvestorCapitalDeployed(investorId: string): number {
  const purchases = getPurchases().filter((p) => p.status !== "completed");
  const investors = getInvestors();
  const activeInvestors = investors.filter((i) => i.status === "active");
  const totalActiveInvestment = activeInvestors.reduce(
    (s, i) => s + i.amount,
    0
  );
  const investor = investors.find((i) => i.id === investorId);
  if (!investor) return 0;

  return purchases.reduce((sum, p) => {
    const totalPrincipal = p.costPrice - p.advancePayment;
    const principalPerInstallment =
      p.installmentMonths > 0 ? totalPrincipal / p.installmentMonths : 0;
    const paidFullCount = (p.installmentReceipts || []).filter(
      (r) => r.type === "full"
    ).length;
    const recoveredPrincipal = principalPerInstallment * paidFullCount;
    const netAtRisk = Math.max(0, totalPrincipal - recoveredPrincipal);

    if (p.investorId === investorId) {
      return sum + netAtRisk;
    }
    if (p.investorId === "auto" || !p.investorId) {
      if (totalActiveInvestment === 0) return sum;
      const share = investor.amount / totalActiveInvestment;
      return sum + Math.round(netAtRisk * share);
    }
    return sum;
  }, 0);
}

// ─── Purchase-Investor Linking ────────────────────────────────────────────────

export function getPurchasesForInvestor(investorId: string): EMIPurchase[] {
  const purchases = getPurchases();
  const investors = getInvestors();
  const activeInvestors = investors.filter((i) => i.status === "active");

  return purchases.filter((p) => {
    if (p.investorId === investorId) return true;
    if (p.investorId === "auto" || !p.investorId) {
      return activeInvestors.some((i) => i.id === investorId);
    }
    return false;
  });
}

// ─── Monthly Profit Helpers ───────────────────────────────────────────────────

export function getMonthlyProfits(months = 6): MonthlyProfit[] {
  const purchases = getPurchases();
  const monthMap = new Map<string, MonthlyProfit>();

  purchases.forEach((p) => {
    const month = p.date.substring(0, 7);
    if (!monthMap.has(month)) {
      monthMap.set(month, {
        month,
        totalProfit: 0,
        investorProfit: 0,
        platformProfit: 0,
        purchaseCount: 0,
      });
    }
    const data = monthMap.get(month)!;
    const profit = p.sellingPrice - (p.costPrice - p.advancePayment);
    const investorShare = Math.round(
      (profit * (p.investorProfitPercent || 50)) / 100
    );
    data.totalProfit += profit;
    data.investorProfit += investorShare;
    data.platformProfit += profit - investorShare;
    data.purchaseCount += 1;
  });

  return Array.from(monthMap.values())
    .sort((a, b) => b.month.localeCompare(a.month))
    .slice(0, months);
}

// Groups by the date each installment was PAID (not purchase date)
export function getInvestorMonthlyProfits(
  investorId: string,
  months = 6
): InvestorMonthlyProfit[] {
  const purchases = getPurchases();
  const investors = getInvestors();
  const activeInvestors = investors.filter((i) => i.status === "active");
  const totalActiveInvestment = activeInvestors.reduce(
    (s, i) => s + i.amount,
    0
  );
  const investor = investors.find((i) => i.id === investorId);
  if (!investor) return [];

  const monthMap = new Map<string, InvestorMonthlyProfit>();

  purchases.forEach((p) => {
    const totalExpectedProfit =
      p.sellingPrice - (p.costPrice - p.advancePayment);
    const profitPerInstallment =
      p.installmentMonths > 0 ? totalExpectedProfit / p.installmentMonths : 0;
    const investorProfitPerInstallment =
      (profitPerInstallment * (p.investorProfitPercent || 50)) / 100;

    let shareMultiplier = 0;
    if (p.investorId === investorId) {
      shareMultiplier = 1;
    } else if (
      (p.investorId === "auto" || !p.investorId) &&
      totalActiveInvestment > 0
    ) {
      shareMultiplier = investor.amount / totalActiveInvestment;
    }

    if (shareMultiplier === 0) return;

    (p.installmentReceipts || [])
      .filter((r) => r.type === "full")
      .forEach((r) => {
        const month = r.date.substring(0, 7);
        const profitFromReceipt = Math.round(
          investorProfitPerInstallment * shareMultiplier
        );
        if (!monthMap.has(month)) {
          monthMap.set(month, { month, profit: 0, purchaseCount: 0 });
        }
        const data = monthMap.get(month)!;
        data.profit += profitFromReceipt;
        data.purchaseCount += 1;
      });
  });

  return Array.from(monthMap.values())
    .sort((a, b) => b.month.localeCompare(a.month))
    .slice(0, months);
}

export function getPurchasesByMonth(month: string): EMIPurchase[] {
  return getPurchases().filter((p) => p.date.startsWith(month));
}

export function getCurrentMonthProfit(): MonthlyProfit {
  const currentMonth = new Date().toISOString().substring(0, 7);
  const monthlyProfits = getMonthlyProfits(1);
  if (monthlyProfits.length > 0 && monthlyProfits[0].month === currentMonth) {
    return monthlyProfits[0];
  }
  return {
    month: currentMonth,
    totalProfit: 0,
    investorProfit: 0,
    platformProfit: 0,
    purchaseCount: 0,
  };
}

export function getPaidInstallmentProfitByMonth(month: string): MonthlyProfit {
  const purchases = getPurchases();
  let totalProfit = 0;
  let investorProfit = 0;
  let platformProfit = 0;
  let purchaseCount = 0;

  purchases.forEach((p) => {
    const profitPerInstallment =
      (p.sellingPrice - (p.costPrice - p.advancePayment)) /
      p.installmentMonths;

    const paidThisMonth = (p.installmentReceipts || []).filter(
      (r) => r.type === "full" && r.date.startsWith(month)
    ).length;

    if (paidThisMonth > 0) {
      const monthProfit = profitPerInstallment * paidThisMonth;
      const invShare = Math.round(
        (monthProfit * (p.investorProfitPercent || 50)) / 100
      );
      totalProfit += monthProfit;
      investorProfit += invShare;
      platformProfit += monthProfit - invShare;
      purchaseCount += 1;
    }
  });

  return {
    month,
    totalProfit: Math.round(totalProfit),
    investorProfit: Math.round(investorProfit),
    platformProfit: Math.round(platformProfit),
    purchaseCount,
  };
}

export function getPaidInstallmentProfits(months = 6): MonthlyProfit[] {
  const result: MonthlyProfit[] = [];
  const now = new Date();
  for (let i = 0; i < months; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    result.push(getPaidInstallmentProfitByMonth(month));
  }
  return result.filter(
    (m) =>
      m.purchaseCount > 0 || m.month === now.toISOString().substring(0, 7)
  );
}

export function formatMonth(month: string): string {
  const [year, monthNum] = month.split("-");
  const date = new Date(parseInt(year), parseInt(monthNum) - 1);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

// ─── Aggregate Summary (for InvestorStatCards) ────────────────────────────────

// ─── Aggregate Summary (for InvestorStatCards) ────────────────────────────────
export function getInvestorAggregateStats() {
  const investors = getInvestors();
  const active = investors.filter(i => i.status === "active");

  const totalCapital = active.reduce((s, i) => s + i.amount, 0);
  const availablePool = getAvailablePool();
  const allocatedCapital = getAllocatedCapital();

  const totalEarnedProfit = active.reduce(
    (s, i) => s + getInvestorEarnedProfit(i.id), 0
  );

  const allTx = getTransactions();
  const totalWithdrawn = allTx
    .filter(t => t.type === "withdraw")
    .reduce((s, t) => s + t.amount, 0);
  const totalReinvested = allTx
    .filter(t => t.type === "reinvest")
    .reduce((s, t) => s + t.amount, 0);
  const pendingWithdraw = Math.max(0, totalEarnedProfit - totalWithdrawn - totalReinvested);

  return {
    totalInvestors: investors.length,
    activeInvestors: active.length,
    totalCapital,
    availablePool,
    allocatedCapital,
    totalEarnedProfit,
    pendingWithdraw,
    totalWithdrawn,
  };
}