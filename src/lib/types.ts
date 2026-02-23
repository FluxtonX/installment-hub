// src/lib/types.ts
// All shared interfaces — becomes your API types when migrating to backend

export interface Investor {
  id: string;
  name: string;
  phone: string;
  email: string;
  amount: number;
  initialAmount: number;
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

export interface InstallmentReceipt {
  date: string;
  amount: number;
  receipt?: string;
  type: "full" | "custom";
}

export interface Witness {
  name: string;
  cnic: string;
  address: string;
  phone: string;
  agreementFile?: string;
}

export interface EMIPurchase {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerWhatsapp?: string;
  customerCnic?: string;
  customerAddress?: string;
  witnesses?: Witness[];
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
  installmentReceipts?: InstallmentReceipt[];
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
  referenceId?: string;
  notes?: string;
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