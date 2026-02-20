// localStorage helper for the financial management system

export interface Investor {
  id: string;
  name: string;
  phone: string;
  email: string;
  amount: number; // This becomes the current total investment
  initialAmount: number; // Track initial investment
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
  type: "initial" | "increase" | "decrease" | "reinvest";
  amount: number;
  date: string;
  notes?: string;
  receipt?: string;
  withdrawType?: "full" | "custom"; // For withdrawal tracking
}

export interface EMIPurchase {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  // In EMIPurchase interface, add:
customerWhatsapp?: string;
customerCnic?: string;
customerAddress?: string;
witnesses?: { name: string; cnic: string; address: string; phone: string; }[];
  itemName: string;
  itemCategory: string;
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
  investorId: string; // "auto" = proportional, or specific investor id
  date: string;
  status: "active" | "completed" | "overdue";
    receipt?: string;
     agreementFile?: string;        // ADD
  installmentReceipts?: { date: string; amount: number; receipt?: string; type: "full" | "custom"; }[]; // ADD
  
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

const INVESTORS_KEY = "mobipay_investors";
const PURCHASES_KEY = "mobipay_purchases";
const SETTINGS_KEY = "mobipay_settings";

const defaultSettings: PlatformSettings = {
  defaultMarkupPercentage: 15,
  defaultMarkupFixed: 5000,
  investorReturnRate: 12.5,
  defaultInvestorProfitPercent: 50,
  maxInstallmentMonths: 24,
  platformName: "MobiPay",
  adminEmail: "admin@mobipay.com",
};
export const getTransactions = (): InvestorTransaction[] => {
  const data = localStorage.getItem("investor_transactions");
  return data ? JSON.parse(data) : [];
};

export const addTransaction = (transaction: Omit<InvestorTransaction, "id">) => {
  const transactions = getTransactions();
  const newTransaction = { ...transaction, id: crypto.randomUUID() };
  transactions.push(newTransaction);
  localStorage.setItem("investor_transactions", JSON.stringify(transactions));
  return newTransaction;
};

export const getTransactionsForInvestor = (investorId: string): InvestorTransaction[] => {
  return getTransactions().filter(t => t.investorId === investorId);
};

// Add function to handle reinvest profit
export const reinvestProfit = (investorId: string, amount: number, receipt?: string) => {
  const investors = getInvestors();
  const investor = investors.find(i => i.id === investorId);
  if (!investor) return;

  investor.amount += amount;
  updateInvestor(investorId, { amount: investor.amount });
  
  addTransaction({
    investorId,
    type: "reinvest",
    amount,
    date: new Date().toISOString().split("T")[0],
    receipt,
  });
};

// Add function to increase investment
export const increaseInvestment = (investorId: string, amount: number, notes?: string, receipt?: string) => {
  const investors = getInvestors();
  const investor = investors.find(i => i.id === investorId);
  if (!investor) return;

  investor.amount += amount;
  updateInvestor(investorId, { amount: investor.amount });
  
  addTransaction({
    investorId,
    type: "increase",
    amount,
    date: new Date().toISOString().split("T")[0],
    notes,
    receipt,
  });
};

// Add function to decrease investment
export const decreaseInvestment = (investorId: string, amount: number, notes?: string, receipt?: string) => {
  const investors = getInvestors();
  const investor = investors.find(i => i.id === investorId);
  if (!investor) return;

  if (investor.amount < amount) {
    throw new Error("Cannot decrease more than current investment");
  }

  investor.amount -= amount;
  updateInvestor(investorId, { amount: investor.amount });
  
  addTransaction({
    investorId,
    type: "decrease",
    amount,
    date: new Date().toISOString().split("T")[0],
    notes,
    receipt,
  });
};




export const hasFullWithdrawalInMonth = (investorId: string, month: string): boolean => {
  const transactions = getTransactionsForInvestor(investorId);
  const [year, monthNum] = month.split('-');
  
  return transactions.some(t => 
    t.type === 'withdraw' && 
    t.withdrawType === 'full' && 
    t.date.startsWith(`${year}-${monthNum}`)
  );
};

// Add function to get total withdrawals for a month
export const getMonthlyWithdrawals = (investorId: string, month: string): number => {
  const transactions = getTransactionsForInvestor(investorId);
  const [year, monthNum] = month.split('-');
  
  return transactions
    .filter(t => t.type === 'withdraw' && t.date.startsWith(`${year}-${monthNum}`))
    .reduce((sum, t) => sum + t.amount, 0);
};

// Add function to withdraw profit
export const withdrawProfit = (
  investorId: string, 
  amount: number, 
  withdrawType: "full" | "custom",
  date: string,
  notes?: string, 
  receipt?: string
) => {
  // If full withdrawal, reset profit date to today so cycle restarts
  if (withdrawType === "full") {
    updateInvestor(investorId, { profitDate: date });
  }
  
  addTransaction({
    investorId, type: "withdraw", amount, date, notes, receipt, withdrawType,
  });
};


// Add these interfaces at the top
export interface MonthlyProfit {
  month: string; // Format: "2026-02"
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
// Generic helpers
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

// Investors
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

export function getTotalInvestmentPool(): number {
  return getInvestors()
    .filter((i) => i.status === "active")
    .reduce((sum, i) => sum + i.amount, 0);
}

// Purchases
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

// Settings
export function getSettings(): PlatformSettings {
  return getItem<PlatformSettings>(SETTINGS_KEY, defaultSettings);
}

export function saveSettings(settings: PlatformSettings) {
  setItem(SETTINGS_KEY, settings);
}

// Calculations
export function calculateSellingPrice(costPrice: number, markupType: "percentage" | "fixed", markupValue: number, advancePayment: number = 0): number {
  const base = costPrice - advancePayment;
  if (markupType === "percentage") {
    return Math.round(base * (1 + markupValue / 100));
  }
  return base + markupValue;
}

export function calculateMonthlyInstallment(remainingAmount: number, months: number): number {
  return months > 0 ? Math.round(remainingAmount / months) : 0;
}

export function formatPKR(amount: number): string {
  return `PKR ${amount.toLocaleString("en-PK")}`;
}

// Available pool = total investments - total cost prices of active purchases
export function getAvailablePool(): number {
  const totalInvested = getTotalInvestmentPool();
  const totalCostUsed = getPurchases()
    .filter((p) => p.status !== "completed")
    .reduce((sum, p) => sum + p.costPrice, 0);
  const totalAdvance = getPurchases()
    .filter((p) => p.status !== "completed")
    .reduce((sum, p) => sum + p.advancePayment, 0);
  return totalInvested - totalCostUsed + totalAdvance;
}

// Profit calculations
export function getTotalProfit(): number {
  return getPurchases().reduce((sum, p) => sum + (p.sellingPrice - (p.costPrice - p.advancePayment)), 0);
}

export function getTotalInvestorProfit(): number {
  return getPurchases().reduce((sum, p) => {
    const profit = p.sellingPrice - (p.costPrice - p.advancePayment);
    return sum + Math.round(profit * (p.investorProfitPercent || 50) / 100);
  }, 0);
}

export function getTotalPlatformProfit(): number {
  return getTotalProfit() - getTotalInvestorProfit();
}

export function getInvestorProfitForPurchase(purchase: EMIPurchase): number {
  const profit = purchase.sellingPrice - (purchase.costPrice - purchase.advancePayment);
  return Math.round(profit * (purchase.investorProfitPercent || 50) / 100);
}
// Get purchases linked to a specific investor (directly or via auto-assign)
export function getPurchasesForInvestor(investorId: string): EMIPurchase[] {
  const purchases = getPurchases();
  const investors = getInvestors();
  const activeInvestors = investors.filter(i => i.status === "active");
  
  return purchases.filter(p => {
    if (p.investorId === investorId) return true;
    if (p.investorId === "auto" || !p.investorId) {
      // Auto-assigned: investor participates if they were active
      return activeInvestors.some(i => i.id === investorId);
    }
    return false;
  });
}

// ✅ CHANGED: Profit only accumulates when an installment is actually PAID.
// Previously this counted total expected (future) profit from all purchases.
// Now it only counts realized profit from paid installment receipts (type === "full").
//
// Formula per purchase:
//   profitPerInstallment = totalExpectedProfit / installmentMonths
//   investorProfitPerInstallment = profitPerInstallment × investorProfitPercent / 100
//   realizedInvestorProfit = investorProfitPerInstallment × numberOfFullyPaidInstallments
//
// Then we subtract withdrawals and reinvestments so the balance reflects
// what the investor can still withdraw.
export function getInvestorEarnedProfit(investorId: string): number {
  const purchases = getPurchases();
  const investors = getInvestors();
  const activeInvestors = investors.filter(i => i.status === "active");
  const totalActiveInvestment = activeInvestors.reduce((s, i) => s + i.amount, 0);
  const investor = investors.find(i => i.id === investorId);
  if (!investor) return 0;

  // ✅ Only count profit from PAID installments (type === "full" receipts)
  const grossRealizedProfit = purchases.reduce((sum, p) => {
    const totalExpectedProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
    const profitPerInstallment = p.installmentMonths > 0
      ? totalExpectedProfit / p.installmentMonths
      : 0;

    // Count only fully paid installments
    const paidFullCount = (p.installmentReceipts || []).filter(r => r.type === "full").length;
    const realizedProfit = profitPerInstallment * paidFullCount;

    // Investor's share of realized profit
    const investorRealizedProfit = Math.round(realizedProfit * (p.investorProfitPercent || 50) / 100);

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

  // Subtract amounts already withdrawn or reinvested (those are no longer "available")
  const transactions = getTransactions();
  const deducted = transactions
    .filter(t => t.investorId === investorId && (t.type === "withdraw" || t.type === "reinvest"))
    .reduce((sum, t) => sum + t.amount, 0);

  return Math.max(0, grossRealizedProfit - deducted);
}
// Get capital deployed for a specific investor
export function getInvestorCapitalDeployed(investorId: string): number {
  const purchases = getPurchases().filter(p => p.status !== "completed");
  const investors = getInvestors();
  const activeInvestors = investors.filter(i => i.status === "active");
  const totalActiveInvestment = activeInvestors.reduce((s, i) => s + i.amount, 0);
  const investor = investors.find(i => i.id === investorId);
  if (!investor) return 0;

  return purchases.reduce((sum, p) => {
    if (p.investorId === investorId) {
      return sum + p.costPrice;
    }
    if (p.investorId === "auto" || !p.investorId) {
      if (totalActiveInvestment === 0) return sum;
      const share = investor.amount / totalActiveInvestment;
      return sum + Math.round(p.costPrice * share);
    }
    return sum;
  }, 0);
}


// Get all purchases for a specific month
export function getPurchasesByMonth(month: string): EMIPurchase[] {
  return getPurchases().filter(p => p.date.startsWith(month));
}

// Get monthly profit breakdown for last N months
export function getMonthlyProfits(months: number = 6): MonthlyProfit[] {
  const purchases = getPurchases();
  const monthMap = new Map<string, MonthlyProfit>();

  // Get all unique months from purchases
  purchases.forEach(p => {
    const month = p.date.substring(0, 7); // "2026-02"
    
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
    const investorShare = Math.round(profit * (p.investorProfitPercent || 50) / 100);
    const platformShare = profit - investorShare;

    data.totalProfit += profit;
    data.investorProfit += investorShare;
    data.platformProfit += platformShare;
    data.purchaseCount += 1;
  });

  // Convert to array and sort by month (newest first)
  return Array.from(monthMap.values())
    .sort((a, b) => b.month.localeCompare(a.month))
    .slice(0, months);
}

// ✅ CHANGED: Monthly profit now groups by the DATE of each paid installment receipt,
// not by the purchase date. This way the monthly breakdown in InvestorDetailDialog
// reflects when the investor actually earned the profit (when EMI was paid),
// which is consistent with the new getInvestorEarnedProfit logic.
export function getInvestorMonthlyProfits(investorId: string, months: number = 6): InvestorMonthlyProfit[] {
  const purchases = getPurchases();
  const investors = getInvestors();
  const activeInvestors = investors.filter(i => i.status === "active");
  const totalActiveInvestment = activeInvestors.reduce((s, i) => s + i.amount, 0);
  const investor = investors.find(i => i.id === investorId);
  if (!investor) return [];

  const monthMap = new Map<string, InvestorMonthlyProfit>();

  purchases.forEach(p => {
    const totalExpectedProfit = p.sellingPrice - (p.costPrice - p.advancePayment);
    const profitPerInstallment = p.installmentMonths > 0
      ? totalExpectedProfit / p.installmentMonths
      : 0;
    const investorProfitPerInstallment = profitPerInstallment * (p.investorProfitPercent || 50) / 100;

    // Determine this investor's share multiplier for auto-assigned purchases
    let shareMultiplier = 0;
    if (p.investorId === investorId) {
      shareMultiplier = 1;
    } else if ((p.investorId === "auto" || !p.investorId) && totalActiveInvestment > 0) {
      shareMultiplier = investor.amount / totalActiveInvestment;
    }

    if (shareMultiplier === 0) return;

    // Group by the month each installment was actually PAID
    (p.installmentReceipts || [])
      .filter(r => r.type === "full")
      .forEach(r => {
        const month = r.date.substring(0, 7); // "2026-02"
        const profitFromThisReceipt = Math.round(investorProfitPerInstallment * shareMultiplier);

        if (!monthMap.has(month)) {
          monthMap.set(month, { month, profit: 0, purchaseCount: 0 });
        }
        const data = monthMap.get(month)!;
        data.profit += profitFromThisReceipt;
        data.purchaseCount += 1;
      });
  });

  return Array.from(monthMap.values())
    .sort((a, b) => b.month.localeCompare(a.month))
    .slice(0, months);
}

// Get profit for current month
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

// Get profit from PAID installments for a specific month
export function getPaidInstallmentProfitByMonth(month: string): MonthlyProfit {
  const purchases = getPurchases();
  let totalProfit = 0;
  let investorProfit = 0;
  let platformProfit = 0;
  let purchaseCount = 0;

  purchases.forEach(p => {
    const profitPerInstallment = (p.sellingPrice - (p.costPrice - p.advancePayment)) / p.installmentMonths;
    
    // Count installment receipts paid in this month
    const paidThisMonth = (p.installmentReceipts || []).filter(r => 
      r.type === "full" && r.date.startsWith(month)
    ).length;

    if (paidThisMonth > 0) {
      const monthProfit = profitPerInstallment * paidThisMonth;
      const invShare = Math.round(monthProfit * (p.investorProfitPercent || 50) / 100);
      const platShare = monthProfit - invShare;
      totalProfit += monthProfit;
      investorProfit += invShare;
      platformProfit += platShare;
      purchaseCount += 1;
    }
  });

  return { month, totalProfit: Math.round(totalProfit), investorProfit: Math.round(investorProfit), platformProfit: Math.round(platformProfit), purchaseCount };
}

// Get paid installment profits for last N months
export function getPaidInstallmentProfits(months: number = 6): MonthlyProfit[] {
  const result: MonthlyProfit[] = [];
  const now = new Date();
  for (let i = 0; i < months; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    result.push(getPaidInstallmentProfitByMonth(month));
  }
  return result.filter(m => m.purchaseCount > 0 || m.month === now.toISOString().substring(0, 7));
}

// Format month for display
export function formatMonth(month: string): string {
  const [year, monthNum] = month.split('-');
  const date = new Date(parseInt(year), parseInt(monthNum) - 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}