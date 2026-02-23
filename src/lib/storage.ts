// src/lib/storage.ts
// ─── Raw Storage Layer ────────────────────────────────────────────────────────
// ONLY this file reads/writes localStorage.
// To migrate to backend: replace each Store's methods with fetch() calls.
// All service files that import from here will work without changes.

import type {
  Investor, InvestorTransaction, EMIPurchase, PlatformSettings,
  PlatformCapital, PlatformExpense, PlatformWithdrawal, CashTransaction,
} from "./types";

const KEYS = {
  investors:            "mobipay_investors",
  purchases:            "mobipay_purchases",
  settings:             "mobipay_settings",
  transactions:         "investor_transactions",
  platformCapital:      "mobipay_platform_capital",
  platformExpenses:     "mobipay_platform_expenses",
  platformWithdrawals:  "mobipay_platform_withdrawals",
  cashLedger:           "mobipay_cash_ledger",
} as const;

const DEFAULT_SETTINGS: PlatformSettings = {
  defaultMarkupPercentage: 15,
  defaultMarkupFixed: 5000,
  investorReturnRate: 12.5,
  defaultInvestorProfitPercent: 50,
  maxInstallmentMonths: 24,
  platformName: "MobiPay",
  adminEmail: "admin@mobipay.com",
};

function read<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch { return fallback; }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function newId(): string {
  return crypto.randomUUID();
}

// ─── Investors ────────────────────────────────────────────────────────────────
export const InvestorStore = {
  getAll: (): Investor[] => read(KEYS.investors, []),

  add: (data: Omit<Investor, "id">): Investor => {
    const all = InvestorStore.getAll();
    const record: Investor = { ...data, id: newId() };
    write(KEYS.investors, [...all, record]);
    return record;
  },

  update: (id: string, data: Partial<Investor>): void => {
    const all = InvestorStore.getAll();
    const idx = all.findIndex(i => i.id === id);
    if (idx !== -1) { all[idx] = { ...all[idx], ...data }; write(KEYS.investors, all); }
  },

  delete: (id: string): void => {
    write(KEYS.investors, InvestorStore.getAll().filter(i => i.id !== id));
  },
};

// ─── Purchases ────────────────────────────────────────────────────────────────
export const PurchaseStore = {
  getAll: (): EMIPurchase[] => read(KEYS.purchases, []),

  add: (data: Omit<EMIPurchase, "id">): EMIPurchase => {
    const all = PurchaseStore.getAll();
    const record: EMIPurchase = { ...data, id: newId() };
    write(KEYS.purchases, [...all, record]);
    return record;
  },

  update: (id: string, data: Partial<EMIPurchase>): void => {
    const all = PurchaseStore.getAll();
    const idx = all.findIndex(p => p.id === id);
    if (idx !== -1) { all[idx] = { ...all[idx], ...data }; write(KEYS.purchases, all); }
  },

  delete: (id: string): void => {
    write(KEYS.purchases, PurchaseStore.getAll().filter(p => p.id !== id));
  },
};

// ─── Investor Transactions ────────────────────────────────────────────────────
export const TransactionStore = {
  getAll: (): InvestorTransaction[] => read(KEYS.transactions, []),

  add: (data: Omit<InvestorTransaction, "id">): InvestorTransaction => {
    const all = TransactionStore.getAll();
    const record: InvestorTransaction = { ...data, id: newId() };
    write(KEYS.transactions, [...all, record]);
    return record;
  },

  getByInvestor: (investorId: string): InvestorTransaction[] =>
    TransactionStore.getAll().filter(t => t.investorId === investorId),
};

// ─── Platform Capital ─────────────────────────────────────────────────────────
export const PlatformCapitalStore = {
  getAll: (): PlatformCapital[] => read(KEYS.platformCapital, []),

  add: (data: Omit<PlatformCapital, "id">): PlatformCapital => {
    const all = PlatformCapitalStore.getAll();
    const record: PlatformCapital = { ...data, id: newId() };
    write(KEYS.platformCapital, [...all, record]);
    return record;
  },

  delete: (id: string): void => {
    write(KEYS.platformCapital, PlatformCapitalStore.getAll().filter(e => e.id !== id));
  },

  total: (): number => PlatformCapitalStore.getAll().reduce((s, e) => s + e.amount, 0),
};

// ─── Platform Expenses ────────────────────────────────────────────────────────
export const PlatformExpenseStore = {
  getAll: (): PlatformExpense[] => read(KEYS.platformExpenses, []),

  add: (data: Omit<PlatformExpense, "id">): PlatformExpense => {
    const all = PlatformExpenseStore.getAll();
    const record: PlatformExpense = { ...data, id: newId() };
    write(KEYS.platformExpenses, [...all, record]);
    return record;
  },

  update: (id: string, data: Partial<PlatformExpense>): void => {
    const all = PlatformExpenseStore.getAll();
    const idx = all.findIndex(e => e.id === id);
    if (idx !== -1) { all[idx] = { ...all[idx], ...data }; write(KEYS.platformExpenses, all); }
  },

  delete: (id: string): void => {
    write(KEYS.platformExpenses, PlatformExpenseStore.getAll().filter(e => e.id !== id));
  },

  total: (): number => PlatformExpenseStore.getAll().reduce((s, e) => s + e.amount, 0),

  byCategory: (): Record<string, number> =>
    PlatformExpenseStore.getAll().reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>),
};

// ─── Platform Withdrawals ─────────────────────────────────────────────────────
export const PlatformWithdrawalStore = {
  getAll: (): PlatformWithdrawal[] => read(KEYS.platformWithdrawals, []),

  add: (data: Omit<PlatformWithdrawal, "id">): PlatformWithdrawal => {
    const all = PlatformWithdrawalStore.getAll();
    const record: PlatformWithdrawal = { ...data, id: newId() };
    write(KEYS.platformWithdrawals, [...all, record]);
    return record;
  },

  delete: (id: string): void => {
    write(KEYS.platformWithdrawals, PlatformWithdrawalStore.getAll().filter(w => w.id !== id));
  },

  total: (): number => PlatformWithdrawalStore.getAll().reduce((s, w) => s + w.amount, 0),
};

// ─── Cash Ledger ──────────────────────────────────────────────────────────────
export const CashLedgerStore = {
  getAll: (): CashTransaction[] => read(KEYS.cashLedger, []),

  add: (data: Omit<CashTransaction, "id">): CashTransaction => {
    const all = CashLedgerStore.getAll();
    const record: CashTransaction = { ...data, id: newId() };
    write(KEYS.cashLedger, [...all, record]);
    return record;
  },
};

// ─── Settings ─────────────────────────────────────────────────────────────────
export const SettingsStore = {
  get: (): PlatformSettings => read(KEYS.settings, DEFAULT_SETTINGS),
  save: (settings: PlatformSettings): void => write(KEYS.settings, settings),
};