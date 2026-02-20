export interface Witness {
  name: string;
  cnic: string;
  address: string;
  phone: string;
   agreementFile?: string;
}

export interface EMIFormData {
  customerName: string;
  customerPhone: string;
  customerWhatsapp: string;
  customerEmail: string;
  customerCnic: string;
  customerAddress: string;
  itemName: string;
  itemCategory: string;
  costPrice: string;
  markupType: "percentage" | "fixed";
  markupValue: string;
  advancePayment: string;
  installmentMonths: string;
  investorProfitPercent: string;
  selectedInvestorId: string;
  receipt: string;
  agreementFile: string;
  purchaseDate: Date;
  witnesses: Witness[];
}

export const emptyWitness = (): Witness => ({
  name: "", cnic: "", address: "", phone: "",
});

export const defaultFormData = (): EMIFormData => ({
  customerName: "", customerPhone: "", customerWhatsapp: "",
  customerEmail: "", customerCnic: "", customerAddress: "",
  itemName: "", itemCategory: "mobile",
  costPrice: "", markupType: "percentage", markupValue: "",
  advancePayment: "", installmentMonths: "",
  investorProfitPercent: "", selectedInvestorId: "auto",
  receipt: "", agreementFile: "", purchaseDate: new Date(),
  witnesses: [],
});