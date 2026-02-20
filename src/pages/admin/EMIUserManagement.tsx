// import { useState, useEffect } from "react";
// import { Search, Plus, MoreHorizontal, Eye, Trash2, Mail, Phone as PhoneIcon, Calendar, Smartphone, Package,Pencil } from "lucide-react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
// import { Separator } from "@/components/ui/separator";
// import { Progress } from "@/components/ui/progress";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
// import { toast } from "sonner";
// import {
//   type EMIPurchase, type Investor,
//   getPurchases, addPurchase, deletePurchase, updatePurchase,
//   getSettings, getAvailablePool, calculateSellingPrice, calculateMonthlyInstallment, formatPKR,
//   getInvestorProfitForPurchase, getInvestors,
// } from "@/lib/localStorage";

// import { format } from "date-fns";
// import { cn } from "@/lib/utils";
// import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
// import { Calendar as CalendarPicker } from "@/components/ui/calendar";
// import { Calendar as CalendarIcon } from "lucide-react";

// const EMIUserManagement = () => {
//   const [search, setSearch] = useState("");
//   const [purchases, setPurchases] = useState<EMIPurchase[]>([]);
//   const [selectedUser, setSelectedUser] = useState<EMIPurchase | null>(null);
//   const [showAdd, setShowAdd] = useState(false);

//   // Form state
//   const [customerName, setCustomerName] = useState("");
//   const [customerPhone, setCustomerPhone] = useState("");
//   const [customerEmail, setCustomerEmail] = useState("");
//   const [itemName, setItemName] = useState("");
//   const [itemCategory, setItemCategory] = useState("mobile");
//   const [costPrice, setCostPrice] = useState("");
//   const [markupType, setMarkupType] = useState<"percentage" | "fixed">("percentage");
//   const [markupValue, setMarkupValue] = useState("");
//   const [advancePayment, setAdvancePayment] = useState("");
//   const [installmentMonths, setInstallmentMonths] = useState("");
//   const [investorProfitPercent, setInvestorProfitPercent] = useState("");
//   const [selectedInvestorId, setSelectedInvestorId] = useState("auto");
//   const [receipt, setReceipt] = useState<string>(""); 
//   const [showEdit, setShowEdit] = useState(false);
// const [editingPurchase, setEditingPurchase] = useState<EMIPurchase | null>(null);
// const [editCustomerName, setEditCustomerName] = useState("");
// const [editCustomerPhone, setEditCustomerPhone] = useState("");
// const [editCustomerEmail, setEditCustomerEmail] = useState("");
// const [editItemName, setEditItemName] = useState("");
// const [editItemCategory, setEditItemCategory] = useState("mobile");
// const [editCostPrice, setEditCostPrice] = useState("");
// const [editMarkupType, setEditMarkupType] = useState<"percentage" | "fixed">("percentage");
// const [editMarkupValue, setEditMarkupValue] = useState("");
// const [editAdvancePayment, setEditAdvancePayment] = useState("");
// const [editInstallmentMonths, setEditInstallmentMonths] = useState("");
// const [editInvestorProfitPercent, setEditInvestorProfitPercent] = useState("");
// const [editInvestorId, setEditInvestorId] = useState("auto");
// const [editReceipt, setEditReceipt] = useState<string>("");
// const [agreementFile, setAgreementFile] = useState<string>("");
// const [editAgreementFile, setEditAgreementFile] = useState<string>("");
// const [purchaseDate, setPurchaseDate] = useState<Date>(new Date());
// const [showPayDialog, setShowPayDialog] = useState(false);
// const [payingPurchase, setPayingPurchase] = useState<EMIPurchase | null>(null);
// const [payAmount, setPayAmount] = useState("");
// const [payType, setPayType] = useState<"full" | "custom">("full");
// const [payReceipt, setPayReceipt] = useState("");
// const [payDate, setPayDate] = useState<Date>(new Date());

//   const reload = () => setPurchases(getPurchases());
//   useEffect(() => { reload(); }, []);

//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//   const file = e.target.files?.[0];
//   if (file) {
//     if (file.size > 5 * 1024 * 1024) {
//       toast.error("File size should be less than 5MB");
//       return;
//     }
//     const reader = new FileReader();
//     reader.onloadend = () => {
//       setReceipt(reader.result as string);
//     };
//     reader.readAsDataURL(file);
//   }
// };

//   const settings = getSettings();
//   const availablePool = getAvailablePool();
//   const allInvestors = getInvestors().filter(i => i.status === "active");

//   // Auto-calculations
// const cost = Number(costPrice) || 0;
// const advance = Number(advancePayment) || 0;
// const markup = Number(markupValue) || (markupType === "percentage" ? settings.defaultMarkupPercentage : settings.defaultMarkupFixed);
// const sellingPrice = calculateSellingPrice(cost, markupType, markup, advance);
// const profitPercent = Number(investorProfitPercent) || settings.defaultInvestorProfitPercent;
// const profit = sellingPrice - (cost - advance); // markup amount only
// const investorShare = Math.round(profit * profitPercent / 100);
// const platformShare = profit - investorShare;
// const remaining = sellingPrice; // selling price IS the remaining (after advance already subtracted in calc)
// const months = Number(installmentMonths) || 1;
// const monthlyEMI = calculateMonthlyInstallment(remaining, months);

//   const filtered = purchases.filter(
//     (p) => p.customerName.toLowerCase().includes(search.toLowerCase()) || p.itemName.toLowerCase().includes(search.toLowerCase())
//   );

// const resetForm = () => {
//   setCustomerName(""); setCustomerPhone(""); setCustomerEmail("");
//   setItemName(""); setItemCategory("mobile"); setCostPrice("");
//   setMarkupType("percentage"); setMarkupValue(""); setAdvancePayment(""); setInstallmentMonths("");
//   setInvestorProfitPercent(""); setSelectedInvestorId("auto");
//   setReceipt(""); setAgreementFile(""); setPurchaseDate(new Date());
// };

// const handleAdd = () => {
//   if (!customerName || !itemName || cost <= 0) {
//     toast.error("Customer name, item name, and valid cost price are required");
//     return;
//   }
//   if (cost > availablePool) {
//     toast.error("Cost price exceeds available investment pool!");
//     return;
//   }
//   addPurchase({
//     customerName, customerPhone, customerEmail,
//     itemName, itemCategory,
//     costPrice: cost,
//     markupType, markupValue: markup,
//     sellingPrice,
//     advancePayment: advance,
//     remainingAmount: sellingPrice, // remaining = selling price (advance already baked in)
//     installmentMonths: months,
//     monthlyInstallment: monthlyEMI,
//     paidInstallments: 0,
//     investorProfitPercent: profitPercent,
//     investorId: selectedInvestorId,
//     date: format(purchaseDate, "yyyy-MM-dd"),
//     status: "active",
//     receipt,
//     agreementFile,
//     installmentReceipts: [],
//   });
//   toast.success("EMI purchase added successfully!");
//   resetForm();
//   setShowAdd(false);
//   reload();
// };

//   const handleDelete = (id: string) => {
//     deletePurchase(id);
//     toast.success("Purchase record removed");
//     reload();
//   };

// const openPayDialog = (purchase: EMIPurchase) => {
//   setPayingPurchase(purchase);
//   setPayAmount(String(purchase.monthlyInstallment));
//   setPayType("full");
//   setPayReceipt("");
//   setPayDate(new Date());
//   setShowPayDialog(true);
// };

// const handleMarkPaid = () => {
//   if (!payingPurchase) return;
//   const amount = Number(payAmount);
//   if (!amount || amount <= 0) { toast.error("Valid amount is required"); return; }

//   const isFullInstallment = amount >= payingPurchase.monthlyInstallment;
//   const newPaid = isFullInstallment ? payingPurchase.paidInstallments + 1 : payingPurchase.paidInstallments;
//   const newRemaining = Math.max(0, payingPurchase.remainingAmount - amount);
//   const isDue = !isFullInstallment;

//   const newReceipts = [
//     ...(payingPurchase.installmentReceipts || []),
//     {
//       date: format(payDate, "yyyy-MM-dd"),
//       amount,
//       receipt: payReceipt || undefined,
//       type: isDue ? "custom" as const : "full" as const,
//     }
//   ];

//   updatePurchase(payingPurchase.id, {
//     paidInstallments: newPaid,
//     remainingAmount: newRemaining,
//     status: newRemaining <= 0 ? "completed" : isDue ? "overdue" : "active",
//     installmentReceipts: newReceipts,
//   });

//   toast.success(isDue ? "Partial payment recorded (marked as due)" : "Installment marked as paid!");
//   setShowPayDialog(false);
//   setPayingPurchase(null);
//   reload();
// };

//   const openEdit = (p: EMIPurchase) => {
//   setEditingPurchase(p);
//   setEditCustomerName(p.customerName);
//   setEditCustomerPhone(p.customerPhone);
//   setEditCustomerEmail(p.customerEmail);
//   setEditItemName(p.itemName);
//   setEditItemCategory(p.itemCategory);
//   setEditCostPrice(String(p.costPrice));
//   setEditMarkupType(p.markupType);
//   setEditMarkupValue(String(p.markupValue));
//   setEditAdvancePayment(String(p.advancePayment));
//   setEditInstallmentMonths(String(p.installmentMonths));
//   setEditInvestorProfitPercent(String(p.investorProfitPercent));
//   setEditInvestorId(p.investorId);
//   setEditReceipt(p.receipt || "");
//   setShowEdit(true);
// };

// const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//   const file = e.target.files?.[0];
//   if (file) {
//     if (file.size > 5 * 1024 * 1024) {
//       toast.error("File size should be less than 5MB");
//       return;
//     }
//     const reader = new FileReader();
//     reader.onloadend = () => setEditReceipt(reader.result as string);
//     reader.readAsDataURL(file);
//   }
// };

// const handleAgreementFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//   const file = e.target.files?.[0];
//   if (file) {
//     if (file.size > 5 * 1024 * 1024) { toast.error("File size should be less than 5MB"); return; }
//     const reader = new FileReader();
//     reader.onloadend = () => setAgreementFile(reader.result as string);
//     reader.readAsDataURL(file);
//   }
// };

// const handlePayReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//   const file = e.target.files?.[0];
//   if (file) {
//     if (file.size > 5 * 1024 * 1024) { toast.error("File size should be less than 5MB"); return; }
//     const reader = new FileReader();
//     reader.onloadend = () => setPayReceipt(reader.result as string);
//     reader.readAsDataURL(file);
//   }
// };

// const handleEdit = () => {
//   if (!editingPurchase || !editCustomerName || !editItemName || Number(editCostPrice) <= 0) {
//     toast.error("Customer name, item name, and valid cost price are required");
//     return;
//   }

// const editCost = Number(editCostPrice) || 0;
// const editAdvanceAmt = Number(editAdvancePayment) || 0;
// const editMarkup = Number(editMarkupValue) || (editMarkupType === "percentage" ? settings.defaultMarkupPercentage : settings.defaultMarkupFixed);
// const editSellingPrice = calculateSellingPrice(editCost, editMarkupType, editMarkup, editAdvanceAmt);
// const editProfit = editSellingPrice - (editCost - editAdvanceAmt);
// const editProfitPct = Number(editInvestorProfitPercent) || settings.defaultInvestorProfitPercent;
// const editInvestorShare = Math.round(editProfit * editProfitPct / 100);
// const editPlatformShare = editProfit - editInvestorShare;
// const editRemaining = editSellingPrice;
// const editMonthlyEMIPreview = calculateMonthlyInstallment(editRemaining, Number(editInstallmentMonths) || 1);

//   updatePurchase(editingPurchase.id, {
//     customerName: editCustomerName,
//     customerPhone: editCustomerPhone,
//     customerEmail: editCustomerEmail,
//     itemName: editItemName,
//     itemCategory: editItemCategory,
//     costPrice: editCost,
//     markupType: editMarkupType,
//     markupValue: editMarkup,
//     sellingPrice: editSelling,
//     advancePayment: editAdvance,
//     remainingAmount: Math.max(0, editRemaining),
//     installmentMonths: editMonths,
//     monthlyInstallment: editMonthlyEMI,
//     investorProfitPercent: editProfitPercent,
//     investorId: editInvestorId,
//     receipt: editReceipt,
//   });

//   toast.success("Purchase updated successfully!");
//   setShowEdit(false);
//   setEditingPurchase(null);
//   reload();
// };

// const editCost = Number(editCostPrice) || 0;
// const editMarkup = Number(editMarkupValue) || (editMarkupType === "percentage" ? settings.defaultMarkupPercentage : settings.defaultMarkupFixed);
// const editSellingPrice = calculateSellingPrice(editCost, editMarkupType, editMarkup);
// const editProfit = editSellingPrice - editCost;
// const editProfitPct = Number(editInvestorProfitPercent) || settings.defaultInvestorProfitPercent;
// const editInvestorShare = Math.round(editProfit * editProfitPct / 100);
// const editPlatformShare = editProfit - editInvestorShare;
// const editRemaining = editSellingPrice - (Number(editAdvancePayment) || 0);
// const editMonthlyEMIPreview = calculateMonthlyInstallment(editRemaining, Number(editInstallmentMonths) || 1);

//   return (
//     <div className="space-y-6">
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-foreground">EMI / Installment Users</h1>
//           <p className="text-muted-foreground text-sm">Manage installment purchases and track payments</p>
//         </div>
//         <Button onClick={() => setShowAdd(true)}><Plus className="mr-2 h-4 w-4" />Add Purchase</Button>
//       </div>

//       <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
//         <Card className="card-shadow">
//           <CardContent className="p-4 text-center">
//             <p className="text-2xl font-bold text-foreground">{purchases.length}</p>
//             <p className="text-xs text-muted-foreground">Total Purchases</p>
//           </CardContent>
//         </Card>
//         <Card className="card-shadow">
//           <CardContent className="p-4 text-center">
//             <p className="text-2xl font-bold text-emerald-500">{purchases.filter(p => p.status === "active").length}</p>
//             <p className="text-xs text-muted-foreground">Active EMIs</p>
//           </CardContent>
//         </Card>
//         <Card className="card-shadow">
//           <CardContent className="p-4 text-center">
//             <p className="text-2xl font-bold text-primary">{purchases.filter(p => p.status === "completed").length}</p>
//             <p className="text-xs text-muted-foreground">Completed</p>
//           </CardContent>
//         </Card>
//         <Card className="card-shadow">
//           <CardContent className="p-4 text-center">
//             <p className="text-2xl font-bold text-amber-500">{formatPKR(availablePool)}</p>
//             <p className="text-xs text-muted-foreground">Available Pool</p>
//           </CardContent>
//         </Card>
//       </div>

//       <Card className="card-shadow">
//         <CardHeader className="flex flex-row items-center justify-between">
//           <CardTitle className="text-lg">All Purchases</CardTitle>
//           <div className="relative">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//             <Input placeholder="Search..." className="pl-9 w-60" value={search} onChange={(e) => setSearch(e.target.value)} />
//           </div>
//         </CardHeader>
//         <CardContent>
//           {filtered.length === 0 ? (
//             <div className="text-center py-12 text-muted-foreground">
//               <Package className="mx-auto h-10 w-10 mb-3 opacity-40" />
//               <p className="font-medium">No purchases yet</p>
//               <p className="text-sm">Click "Add Purchase" to get started</p>
//             </div>
//           ) : (
//             <Table>
//               <TableHeader>
//                 <TableRow>
//                   <TableHead>Customer</TableHead>
//                   <TableHead>Item</TableHead>
//                   <TableHead>Selling Price</TableHead>
//                   <TableHead>Paid</TableHead>
//                   <TableHead>Remaining</TableHead>
//                   <TableHead>EMIs</TableHead>
//                   <TableHead>Status</TableHead>
//                <TableHead>Receipt</TableHead>
// <TableHead>Agreement</TableHead> {/* ADD THIS */}
//                   <TableHead className="w-12"></TableHead>
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {filtered.map((p) => (
//                   <TableRow key={p.id}>
//                     <TableCell>
//                       <div>
//                         <p className="font-medium">{p.customerName}</p>
//                         <p className="text-xs text-muted-foreground">{p.customerPhone}</p>
//                       </div>
//                     </TableCell>
//                     <TableCell>
//                       <div>
//                         <p className="font-medium">{p.itemName}</p>
//                         <p className="text-xs text-muted-foreground capitalize">{p.itemCategory}</p>
//                       </div>
//                     </TableCell>
//                     <TableCell className="font-semibold">{formatPKR(p.sellingPrice)}</TableCell>
//                     <TableCell className="text-emerald-500 font-medium">
//                       {formatPKR(p.advancePayment + p.monthlyInstallment * p.paidInstallments)}
//                     </TableCell>
//                     <TableCell className="text-amber-500 font-medium">{formatPKR(p.remainingAmount)}</TableCell>
//                     <TableCell>{p.paidInstallments}/{p.installmentMonths}</TableCell>
//                     <TableCell>
//                       <Badge variant={p.status === "active" ? "default" : p.status === "completed" ? "secondary" : "destructive"}>
//                         {p.status}
//                       </Badge>
//                     </TableCell>
// <TableCell>
//   {p.receipt ? (
//     <a href={p.receipt} download={`receipt-${p.customerName}.${p.receipt.startsWith('data:image') ? 'png' : 'pdf'}`}>
//       <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
//         <Download className="h-3 w-3" />Receipt
//       </Button>
//     </a>
//   ) : <span className="text-xs text-muted-foreground">—</span>}
// </TableCell>
// <TableCell>
//   {p.agreementFile ? (
//     <a href={p.agreementFile} download={`agreement-${p.customerName}.${p.agreementFile.startsWith('data:image') ? 'png' : 'pdf'}`}>
//       <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
//         <Download className="h-3 w-3" />Agreement
//       </Button>
//     </a>
//   ) : <span className="text-xs text-muted-foreground">—</span>}
// </TableCell>
//                     <TableCell>
//                       <DropdownMenu>
//                         <DropdownMenuTrigger asChild>
//                           <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
//                         </DropdownMenuTrigger>
//                         <DropdownMenuContent align="end">
//                           <DropdownMenuItem onClick={() => setSelectedUser(p)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
//                             <DropdownMenuItem onClick={() => openEdit(p)}>  {/* ADD THIS */}
//     <Pencil className="mr-2 h-4 w-4" />Edit Purchase
//   </DropdownMenuItem>
//                       {p.status === "active" && (
//   <DropdownMenuItem onClick={() => openPayDialog(p)}>Mark Installment Paid</DropdownMenuItem>
// )}
//                           <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(p.id)}><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
//                         </DropdownMenuContent>
//                       </DropdownMenu>
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               </TableBody>
//             </Table>
//           )}
//         </CardContent>
//       </Card>

// {/* Add Purchase Dialog */}
//       <Dialog open={showAdd} onOpenChange={setShowAdd}>
//         <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
//           <DialogHeader>
//             <DialogTitle>Add New Installment Purchase</DialogTitle>
//           </DialogHeader>
//           <div className="space-y-4 overflow-y-auto flex-1 pr-2">
//             <p className="text-xs text-muted-foreground">Available Pool: <span className="font-bold text-primary">{formatPKR(availablePool)}</span></p>
//             <Separator />
//             <div className="space-y-2">
//   <Label>Purchase Date</Label>
//   <Popover>
//     <PopoverTrigger asChild>
//       <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
//         <CalendarIcon className="mr-2 h-4 w-4" />
//         {format(purchaseDate, "PPP")}
//       </Button>
//     </PopoverTrigger>
//     <PopoverContent className="w-auto p-0" align="start">
//       <CalendarPicker mode="single" selected={purchaseDate} onSelect={(d) => d && setPurchaseDate(d)} initialFocus />
//     </PopoverContent>
//   </Popover>
// </div>

//             <p className="text-sm font-semibold text-foreground">Customer Details</p>
//             <div className="space-y-2">
//               <Label>Customer Name *</Label>
//               <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="e.g. Ahmed Ali" />
//             </div>
//             <div className="grid grid-cols-2 gap-3">
//               <div className="space-y-2">
//                 <Label>Phone</Label>
//                 <Input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="+92 310 1234567" />
//               </div>
//               <div className="space-y-2">
//                 <Label>Email</Label>
//                 <Input value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="ahmed@email.com" />
//               </div>
//             </div>

//         <Separator />
// <p className="text-sm font-semibold text-foreground">Item Details</p>
// <div className="space-y-2">
//   <Label>Select from Inventory <span className="text-xs text-muted-foreground">(Coming Soon)</span></Label>
//   <div className="flex items-center gap-2 h-9 w-full rounded-md border border-input bg-muted/50 px-3 py-2 text-sm text-muted-foreground cursor-not-allowed opacity-70">
//     <Package className="h-3.5 w-3.5 shrink-0" />
//     <span>— Inventory not connected yet —</span>
//   </div>
//   <p className="text-xs text-muted-foreground">Product page will auto-fill this form once connected</p>
// </div>
// <div className="grid grid-cols-2 gap-3">
//   <div className="space-y-2">
//     <Label>Item Name *</Label>
//     <Input value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder="e.g. iPhone 15" />
//   </div>
//   <div className="space-y-2">
//     <Label>Category</Label>
//     <Select value={itemCategory} onValueChange={setItemCategory}>
//       <SelectTrigger><SelectValue /></SelectTrigger>
//       <SelectContent>
//         <SelectItem value="mobile">Mobile Phone</SelectItem>
//         <SelectItem value="laptop">Laptop</SelectItem>
//         <SelectItem value="tablet">Tablet</SelectItem>
//         <SelectItem value="appliance">Home Appliance</SelectItem>
//         <SelectItem value="other">Other</SelectItem>
//       </SelectContent>
//     </Select>
//   </div>
// </div>
//             <Separator />
//             <p className="text-sm font-semibold text-foreground">Pricing & Markup</p>
//             <div className="space-y-2">
//               <Label>Cost Price (PKR) *</Label>
//               <Input type="number" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} placeholder="e.g. 60000" />
//             </div>
//             <div className="grid grid-cols-2 gap-3">
//               <div className="space-y-2">
//                 <Label>Markup Type</Label>
//                 <Select value={markupType} onValueChange={(v: "percentage" | "fixed") => setMarkupType(v)}>
//                   <SelectTrigger><SelectValue /></SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="percentage">Percentage (%)</SelectItem>
//                     <SelectItem value="fixed">Fixed Amount (PKR)</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>
//               <div className="space-y-2">
//                 <Label>Markup Value</Label>
//                 <Input
//                   type="number"
//                   value={markupValue}
//                   onChange={(e) => setMarkupValue(e.target.value)}
//                   placeholder={markupType === "percentage" ? `Default: ${settings.defaultMarkupPercentage}%` : `Default: PKR ${settings.defaultMarkupFixed}`}
//                 />
//               </div>
//             </div>
//             {cost > 0 && (
//               <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
//                 <div className="flex justify-between"><span className="text-muted-foreground">Cost Price:</span><span className="font-medium">{formatPKR(cost)}</span></div>
//                 <div className="flex justify-between"><span className="text-muted-foreground">Markup ({markupType === "percentage" ? `${markup}%` : `PKR ${markup}`}):</span><span className="font-medium">{formatPKR(sellingPrice - cost)}</span></div>
//                 <Separator />
//                 <div className="flex justify-between font-bold"><span>Selling Price:</span><span className="text-primary">{formatPKR(sellingPrice)}</span></div>
//                 <Separator />
//                 <div className="flex justify-between"><span className="text-muted-foreground">Total Profit:</span><span className="font-medium">{formatPKR(profit)}</span></div>
//                 <div className="flex justify-between"><span className="text-muted-foreground">Investor Share ({profitPercent}%):</span><span className="font-medium text-emerald-500">{formatPKR(investorShare)}</span></div>
//                 <div className="flex justify-between"><span className="text-muted-foreground">Platform Share ({100 - profitPercent}%):</span><span className="font-medium text-amber-500">{formatPKR(platformShare)}</span></div>
//               </div>
//             )}

//             <Separator />
//             <p className="text-sm font-semibold text-foreground">Investor Assignment & Profit Share</p>
//             <div className="space-y-2">
//               <Label>Assign Investor</Label>
//               <Select value={selectedInvestorId} onValueChange={setSelectedInvestorId}>
//                 <SelectTrigger><SelectValue /></SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="auto">Auto (Proportional to all active investors)</SelectItem>
//                   {allInvestors.map(inv => (
//                     <SelectItem key={inv.id} value={inv.id}>{inv.name} — {formatPKR(inv.amount)}</SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               <p className="text-xs text-muted-foreground">Select a specific investor or auto-distribute proportionally</p>
//             </div>
//             <div className="space-y-2">
//               <Label>Investor Profit Percentage (%)</Label>
//               <Input
//                 type="number"
//                 value={investorProfitPercent}
//                 onChange={(e) => setInvestorProfitPercent(e.target.value)}
//                 placeholder={`Default: ${settings.defaultInvestorProfitPercent}%`}
//                 min="0" max="100"
//               />
//               <p className="text-xs text-muted-foreground">Percentage of profit shared with investors (default {settings.defaultInvestorProfitPercent}%)</p>
//             </div>

//             <Separator />
//             <p className="text-sm font-semibold text-foreground">Payment Plan</p>
//             <div className="grid grid-cols-2 gap-3">
//               <div className="space-y-2">
//                 <Label>Advance Payment (PKR)</Label>
//                 <Input type="number" value={advancePayment} onChange={(e) => setAdvancePayment(e.target.value)} placeholder="e.g. 10000" />
//               </div>
//               <div className="space-y-2">
//                 <Label>Installment Months</Label>
//                 <Input type="number" value={installmentMonths} onChange={(e) => setInstallmentMonths(e.target.value)} placeholder={`Max: ${settings.maxInstallmentMonths}`} />
//               </div>
//             </div>
//             {cost > 0 && (
//               <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
//                 <div className="flex justify-between"><span className="text-muted-foreground">Remaining after advance:</span><span className="font-medium">{formatPKR(remaining)}</span></div>
//                 <div className="flex justify-between font-bold"><span>Monthly Installment:</span><span className="text-primary">{formatPKR(monthlyEMI)}</span></div>
//               </div>
//             )}

//             {/* ADD RECEIPT SECTION */}


// <Separator />
// <div className="grid grid-cols-2 gap-3">
//   <div className="space-y-2">
//     <Label>Receipt (Image/PDF)</Label>
//     <Input type="file" accept="image/*,.pdf" onChange={handleFileChange} className="cursor-pointer" />
//     {receipt && (
//       receipt.startsWith('data:image')
//         ? <img src={receipt} alt="Receipt" className="h-20 w-20 object-cover rounded border mt-1" />
//         : <p className="text-xs text-emerald-500 mt-1">✓ PDF uploaded</p>
//     )}
//   </div>
//   <div className="space-y-2">
//     <Label>Agreement (Image/PDF)</Label>
//     <Input type="file" accept="image/*,.pdf" onChange={handleAgreementFileChange} className="cursor-pointer" />
//     {agreementFile && (
//       agreementFile.startsWith('data:image')
//         ? <img src={agreementFile} alt="Agreement" className="h-20 w-20 object-cover rounded border mt-1" />
//         : <p className="text-xs text-emerald-500 mt-1">✓ PDF uploaded</p>
//     )}
//   </div>
// </div>
//           </div>
//           <div className="flex gap-2 justify-end pt-4 border-t">
//             <Button variant="outline" onClick={() => { resetForm(); setShowAdd(false); }}>Cancel</Button>
//             <Button onClick={handleAdd}>Add Purchase</Button>
//           </div>
//         </DialogContent>
//       </Dialog>

//       {/* Edit Purchase Dialog */}
//       <Dialog open={showEdit} onOpenChange={setShowEdit}>
//         <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
//           <DialogHeader>
//             <DialogTitle>Edit Purchase</DialogTitle>
//           </DialogHeader>
//           {editingPurchase && (
//             <>
//               <div className="space-y-4 overflow-y-auto flex-1 pr-2">
//                 <Separator />
//                 <p className="text-sm font-semibold text-foreground">Customer Details</p>
//                 <div className="space-y-2">
//                   <Label>Customer Name *</Label>
//                   <Input value={editCustomerName} onChange={(e) => setEditCustomerName(e.target.value)} placeholder="e.g. Ahmed Ali" />
//                 </div>
//                 <div className="grid grid-cols-2 gap-3">
//                   <div className="space-y-2">
//                     <Label>Phone</Label>
//                     <Input value={editCustomerPhone} onChange={(e) => setEditCustomerPhone(e.target.value)} placeholder="+92 310 1234567" />
//                   </div>
//                   <div className="space-y-2">
//                     <Label>Email</Label>
//                     <Input value={editCustomerEmail} onChange={(e) => setEditCustomerEmail(e.target.value)} placeholder="ahmed@email.com" />
//                   </div>
//                 </div>

//              <Separator />
// <p className="text-sm font-semibold text-foreground">Item Details</p>
// <div className="space-y-2">
//   <Label>Select from Inventory <span className="text-xs text-muted-foreground">(Coming Soon)</span></Label>
//   <div className="flex items-center gap-2 h-9 w-full rounded-md border border-input bg-muted/50 px-3 py-2 text-sm text-muted-foreground cursor-not-allowed opacity-70">
//     <Package className="h-3.5 w-3.5 shrink-0" />
//     <span>— Inventory not connected yet —</span>
//   </div>
//   <p className="text-xs text-muted-foreground">Product page will auto-fill this form once connected</p>
// </div>
// <div className="grid grid-cols-2 gap-3">
//   <div className="space-y-2">
//     <Label>Item Name *</Label>
//    <Input value={editItemName} onChange={(e) => setEditItemName(e.target.value)} placeholder="e.g. iPhone 15" />
//   </div>
//   <div className="space-y-2">
//     <Label>Category</Label>
//     <Select value={editItemCategory} onValueChange={setEditItemCategory}>
//       <SelectTrigger><SelectValue /></SelectTrigger>
//       <SelectContent>
//         <SelectItem value="mobile">Mobile Phone</SelectItem>
//         <SelectItem value="laptop">Laptop</SelectItem>
//         <SelectItem value="tablet">Tablet</SelectItem>
//         <SelectItem value="appliance">Home Appliance</SelectItem>
//         <SelectItem value="other">Other</SelectItem>
//       </SelectContent>
//     </Select>
//   </div>
// </div>
//                 <Separator />
//                 <p className="text-sm font-semibold text-foreground">Payment Plan</p>
//                 <div className="grid grid-cols-2 gap-3">
//                   <div className="space-y-2">
//                     <Label>Advance Payment (PKR)</Label>
//                     <Input type="number" value={editAdvancePayment} onChange={(e) => setEditAdvancePayment(e.target.value)} />
//                   </div>
//                   <div className="space-y-2">
//                     <Label>Installment Months</Label>
//                     <Input type="number" value={editInstallmentMonths} onChange={(e) => setEditInstallmentMonths(e.target.value)} />
//                   </div>
//                 </div>
//                 {editCost > 0 && (
//                   <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
//                     <div className="flex justify-between font-bold">
//                       <span>Monthly Installment:</span>
//                       <span className="text-primary">{formatPKR(editMonthlyEMIPreview)}</span>
//                     </div>
//                     <p className="text-[10px] text-amber-500">⚠️ Changing months recalculates future installments only. Paid installments remain unchanged.</p>
//                   </div>
//                 )}

//                 <Separator />
//                 <div className="space-y-2">
//                   <Label>Receipt</Label>
//                   <Input type="file" accept="image/*" onChange={handleEditFileChange} className="cursor-pointer" />
//                   {editReceipt && (
//                     <div className="mt-2 relative w-fit">
//                       <img src={editReceipt} alt="Receipt preview" className="h-20 w-20 object-cover rounded border" />
//                       <Button
//                         size="icon"
//                         variant="destructive"
//                         className="absolute -top-2 -right-2 h-5 w-5"
//                         onClick={() => setEditReceipt("")}
//                       >
//                         <Trash2 className="h-3 w-3" />
//                       </Button>
//                     </div>
//                   )}
//                 </div>
//               </div>
//               <div className="flex gap-2 justify-end pt-4 border-t">
//                 <Button variant="outline" onClick={() => { setShowEdit(false); setEditingPurchase(null); }}>Cancel</Button>
//                 <Button onClick={handleEdit}>Save Changes</Button>
//               </div>
//             </>
//           )}
//         </DialogContent>
//       </Dialog>

// {/* Purchase Detail Dialog */}
//       <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
//         <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
//           <DialogHeader>
//             <DialogTitle>Purchase Details</DialogTitle>
//           </DialogHeader>
//           {selectedUser && (
//             <div className="space-y-5 overflow-y-auto flex-1 pr-2">
//               <div className="flex items-center gap-4">
//                 <div className="h-14 w-14 rounded-full hero-gradient flex items-center justify-center text-primary-foreground font-bold text-lg">
//                   {selectedUser.customerName.split(" ").map(n => n[0]).join("")}
//                 </div>
//                 <div>
//                   <h3 className="text-lg font-bold text-foreground">{selectedUser.customerName}</h3>
//                   <Badge variant={selectedUser.status === "active" ? "default" : selectedUser.status === "completed" ? "secondary" : "destructive"}>
//                     {selectedUser.status}
//                   </Badge>
//                 </div>
//               </div>
//               <Separator />
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="flex items-center gap-2">
//                   <Mail className="h-4 w-4 text-muted-foreground" />
//                   <div>
//                     <p className="text-xs text-muted-foreground">Email</p>
//                     <p className="text-sm font-medium">{selectedUser.customerEmail || "—"}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <PhoneIcon className="h-4 w-4 text-muted-foreground" />
//                   <div>
//                     <p className="text-xs text-muted-foreground">Phone</p>
//                     <p className="text-sm font-medium">{selectedUser.customerPhone || "—"}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <Smartphone className="h-4 w-4 text-muted-foreground" />
//                   <div>
//                     <p className="text-xs text-muted-foreground">Item</p>
//                     <p className="text-sm font-medium">{selectedUser.itemName}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <Calendar className="h-4 w-4 text-muted-foreground" />
//                   <div>
//                     <p className="text-xs text-muted-foreground">Date</p>
//                     <p className="text-sm font-medium">{selectedUser.date}</p>
//                   </div>
//                 </div>
//               </div>
//               <Separator />
//               <div className="space-y-2">
//                 <div className="flex justify-between text-sm">
//                   <span className="text-muted-foreground">EMI Progress</span>
//                   <span className="font-semibold">{selectedUser.paidInstallments}/{selectedUser.installmentMonths} installments</span>
//                 </div>
//                 <Progress value={(selectedUser.paidInstallments / selectedUser.installmentMonths) * 100} className="h-2.5" />
//               </div>
//               <div className="grid grid-cols-2 gap-4 text-sm">
//                 <div className="flex justify-between"><span className="text-muted-foreground">Cost Price:</span><span>{formatPKR(selectedUser.costPrice)}</span></div>
//                 <div className="flex justify-between"><span className="text-muted-foreground">Markup:</span><span>{selectedUser.markupType === "percentage" ? `${selectedUser.markupValue}%` : formatPKR(selectedUser.markupValue)}</span></div>
//                 <div className="flex justify-between"><span className="text-muted-foreground">Selling Price:</span><span className="font-bold">{formatPKR(selectedUser.sellingPrice)}</span></div>
//                 <div className="flex justify-between"><span className="text-muted-foreground">Advance:</span><span>{formatPKR(selectedUser.advancePayment)}</span></div>
//              <div className="flex justify-between"><span className="text-muted-foreground">Total Profit:</span><span className="font-bold">{formatPKR(selectedUser.sellingPrice - (selectedUser.costPrice - selectedUser.advancePayment))}</span></div>
//                 <div className="flex justify-between"><span className="text-muted-foreground">Investor Share ({selectedUser.investorProfitPercent || 50}%):</span><span className="text-emerald-500 font-semibold">{formatPKR(getInvestorProfitForPurchase(selectedUser))}</span></div>
//                 <div className="flex justify-between"><span className="text-muted-foreground">Assigned Investor:</span><span className="font-medium">{selectedUser.investorId === "auto" || !selectedUser.investorId ? "Auto (All Investors)" : allInvestors.find(i => i.id === selectedUser.investorId)?.name || getInvestors().find(i => i.id === selectedUser.investorId)?.name || "Unknown"}</span></div>
//               </div>
//               <div className="grid grid-cols-3 gap-4">
//                 <Card>
//                   <CardContent className="p-3 text-center">
//                     <p className="text-lg font-bold text-foreground">{formatPKR(selectedUser.sellingPrice)}</p>
//                     <p className="text-[10px] text-muted-foreground">Total</p>
//                   </CardContent>
//                 </Card>
//                 <Card>
//                   <CardContent className="p-3 text-center">
//                     <p className="text-lg font-bold text-emerald-500">{formatPKR(selectedUser.advancePayment + selectedUser.monthlyInstallment * selectedUser.paidInstallments)}</p>
//                     <p className="text-[10px] text-muted-foreground">Paid</p>
//                   </CardContent>
//                 </Card>
//                 <Card>
//                   <CardContent className="p-3 text-center">
//                     <p className="text-lg font-bold text-amber-500">{formatPKR(selectedUser.remainingAmount)}</p>
//                     <p className="text-[10px] text-muted-foreground">Remaining</p>
//                   </CardContent>
//                 </Card>
//               </div>
//               {/* ADD RECEIPT SECTION */}
//               {selectedUser.receipt && (
//                 <>
//                   <Separator />
//                   <div>
//                     <p className="text-xs text-muted-foreground mb-2 font-semibold">Receipt</p>
//                     <img 
//                       src={selectedUser.receipt} 
//                       alt="Receipt" 
//                       className="max-w-full h-auto rounded border max-h-64 object-contain"
//                     />
//                   </div>
//                 </>
//               )}
//               {selectedUser.installmentReceipts && selectedUser.installmentReceipts.length > 0 && (
//   <>
//     <Separator />
//     <div>
//       <p className="text-xs text-muted-foreground mb-2 font-semibold">Payment History</p>
//       <div className="space-y-2 max-h-48 overflow-y-auto">
//         {selectedUser.installmentReceipts.map((r, idx) => (
//           <div key={idx} className="flex justify-between items-center text-sm border-b border-border pb-2 last:border-0">
//             <div>
//               <p className="font-medium">{formatPKR(r.amount)}</p>
//               <p className="text-xs text-muted-foreground">{r.date}</p>
//             </div>
//             <div className="flex items-center gap-2">
//               <Badge variant={r.type === "full" ? "default" : "secondary"} className="text-[9px]">
//                 {r.type === "full" ? "Paid" : "Due"}
//               </Badge>
//               {r.receipt && (
//                 <a href={r.receipt} download={`payment-${idx + 1}-${selectedUser.customerName}.${r.receipt.startsWith('data:image') ? 'png' : 'pdf'}`}>
//                   <Button variant="ghost" size="icon" className="h-7 w-7">
//                     <Download className="h-3 w-3" />
//                   </Button>
//                 </a>
//               )}
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   </>
// )}
//               <div className="flex items-center justify-between text-sm">
//                 <span className="text-muted-foreground">Monthly Installment</span>
//                 <span className="font-semibold">{formatPKR(selectedUser.monthlyInstallment)}</span>
//               </div>
//             </div>
//           )}
//         </DialogContent>
//       </Dialog>
//       {/* Pay Installment Dialog */}
// <Dialog open={showPayDialog} onOpenChange={setShowPayDialog}>
//   <DialogContent className="sm:max-w-md">
//     <DialogHeader>
//       <DialogTitle>Record Installment Payment</DialogTitle>
//     </DialogHeader>
//     {payingPurchase && (
//       <div className="space-y-4">
//         <div className="bg-muted/50 rounded-lg p-3 space-y-1">
//           <p className="text-sm text-muted-foreground">Customer: <span className="font-bold text-foreground">{payingPurchase.customerName}</span></p>
//           <p className="text-sm text-muted-foreground">Item: <span className="font-bold text-foreground">{payingPurchase.itemName}</span></p>
//           <p className="text-sm text-muted-foreground">Monthly Installment: <span className="font-bold text-primary">{formatPKR(payingPurchase.monthlyInstallment)}</span></p>
//           <p className="text-sm text-muted-foreground">Remaining Balance: <span className="font-bold text-amber-500">{formatPKR(payingPurchase.remainingAmount)}</span></p>
//           <p className="text-sm text-muted-foreground">Progress: <span className="font-bold">{payingPurchase.paidInstallments}/{payingPurchase.installmentMonths}</span></p>
//         </div>

//         <div className="space-y-2">
//           <Label>Payment Type</Label>
//           <Select value={payType} onValueChange={(v: "full" | "custom") => {
//             setPayType(v);
//             if (v === "full") setPayAmount(String(payingPurchase.monthlyInstallment));
//           }}>
//             <SelectTrigger><SelectValue /></SelectTrigger>
//             <SelectContent>
//               <SelectItem value="full">Full Installment ({formatPKR(payingPurchase.monthlyInstallment)})</SelectItem>
//               <SelectItem value="custom">Custom Amount (partial — stored as due)</SelectItem>
//             </SelectContent>
//           </Select>
//         </div>

//         <div className="space-y-2">
//           <Label>Amount Paid (PKR) *</Label>
//           <Input
//             type="number"
//             value={payAmount}
//             onChange={(e) => setPayAmount(e.target.value)}
//             disabled={payType === "full"}
//             placeholder="Enter amount"
//           />
//           {payType === "custom" && Number(payAmount) < payingPurchase.monthlyInstallment && Number(payAmount) > 0 && (
//             <p className="text-xs text-amber-500">⚠️ Partial payment — this installment will be marked as due</p>
//           )}
//         </div>

//         <div className="space-y-2">
//           <Label>Payment Date</Label>
//           <Popover>
//             <PopoverTrigger asChild>
//               <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
//                 <CalendarIcon className="mr-2 h-4 w-4" />
//                 {format(payDate, "PPP")}
//               </Button>
//             </PopoverTrigger>
//             <PopoverContent className="w-auto p-0" align="start">
//               <CalendarPicker mode="single" selected={payDate} onSelect={(d) => d && setPayDate(d)} initialFocus />
//             </PopoverContent>
//           </Popover>
//         </div>

//         <div className="space-y-2">
//           <Label>Receipt (Optional)</Label>
//           <Input type="file" accept="image/*,.pdf" onChange={handlePayReceiptChange} className="cursor-pointer" />
//           {payReceipt && (
//             payReceipt.startsWith('data:image')
//               ? <img src={payReceipt} alt="Receipt" className="h-20 w-20 object-cover rounded border mt-1" />
//               : <p className="text-xs text-emerald-500 mt-1">✓ PDF uploaded</p>
//           )}
//         </div>

//         <div className="flex gap-2 justify-end pt-2">
//           <Button variant="outline" onClick={() => { setShowPayDialog(false); setPayingPurchase(null); }}>Cancel</Button>
//           <Button onClick={handleMarkPaid}>Record Payment</Button>
//         </div>
//       </div>
//     )}
//   </DialogContent>
// </Dialog>
//     </div>
//   );
// };

// export default EMIUserManagement;

import { useState, useEffect } from "react";
import { Plus, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { getPurchases, getAvailablePool, formatPKR, type EMIPurchase } from "@/lib/localStorage";
import { EMIAddDialog } from "../../features/emi/components/EMIAddDialog";
import { EMIPayDialog } from "../../features/emi/components/EMIPayDialog";
import { EMITable } from "../../features/emi/components/EMITable";
import { getEMIAggregateStats } from "../../features/emi/hooks/useEMICalculations";

type StatusFilter = "all" | "active" | "overdue" | "completed";

const EMIUserManagement = () => {
  const [purchases, setPurchases] = useState<EMIPurchase[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showAdd, setShowAdd] = useState(false);
  const [payingPurchase, setPayingPurchase] = useState<EMIPurchase | null>(null);

  const reload = () => setPurchases(getPurchases());
  useEffect(() => { reload(); }, []);

  const availablePool = getAvailablePool();
  const stats = getEMIAggregateStats(purchases);

  const filtered = purchases
    .filter(p => statusFilter === "all" || p.status === statusFilter)
    .filter(p =>
      p.customerName.toLowerCase().includes(search.toLowerCase()) ||
      p.itemName.toLowerCase().includes(search.toLowerCase()) ||
      ((p as any).customerCnic || "").includes(search) ||
      ((p as any).customerPhone || "").includes(search)
    );

  // Clickable filter stat cards
  const filterCards: { label: string; value: string; color: string; filter: StatusFilter }[] = [
    { label: "Total Purchases", value: String(stats.totalPurchases), color: "text-foreground", filter: "all" },
    { label: "Active EMIs", value: String(stats.activePurchases), color: "text-emerald-500", filter: "active" },
    { label: "Overdue", value: String(stats.overduePurchases), color: "text-destructive", filter: "overdue" },
    { label: "Completed", value: String(stats.completedPurchases), color: "text-primary", filter: "completed" },
  ];

  // Important financial stat cards (not filterable)
  const financialCards = [
    { label: "Available Pool", value: formatPKR(availablePool), color: "text-amber-500", border: "" },
    { label: "Total Receivables", value: formatPKR(stats.totalOutstanding), color: "text-rose-500", border: "" },
    { label: "Total Collected", value: formatPKR(stats.totalCollected), color: "text-emerald-500", border: "" },
    { label: "Total Overdue", value: formatPKR(stats.totalOverdueAmount), color: "text-destructive", border: stats.totalOverdueAmount > 0 ? "border-destructive/30 bg-destructive/5" : "" },
    { label: "Expected Profit", value: formatPKR(stats.totalExpectedProfit), color: "text-violet-500", border: "" },
    { label: "Realized Profit", value: formatPKR(stats.totalRealizedProfit), color: "text-emerald-600", border: "" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">EMI / Installment Users</h1>
          <p className="text-muted-foreground text-sm">Manage installment purchases and track payments</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="mr-2 h-4 w-4" />Add Purchase
        </Button>
      </div>

      {/* Clickable filter cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {filterCards.map(s => (
          <Card
            key={s.label}
            className={`card-shadow cursor-pointer transition-all ${statusFilter === s.filter ? "ring-2 ring-primary" : ""}`}
            onClick={() => setStatusFilter(statusFilter === s.filter ? "all" : s.filter)}
          >
            <CardContent className="p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Important financial stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {financialCards.map(s => (
          <Card key={s.label} className={`card-shadow ${s.border}`}>
            <CardContent className="p-4 text-center">
              <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card className="card-shadow">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle className="text-lg">All Purchases</CardTitle>
            {statusFilter !== "all" && (
              <Badge variant="secondary" className="capitalize">
                {statusFilter}
                <button onClick={() => setStatusFilter("all")} className="ml-1 opacity-60 hover:opacity-100">×</button>
              </Badge>
            )}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search name, CNIC, phone..."
              className="pl-9 w-64"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="mx-auto h-10 w-10 mb-3 opacity-40" />
              <p className="font-medium">
                {search || statusFilter !== "all" ? "No matching purchases" : "No purchases yet"}
              </p>
              <p className="text-sm">
                {!search && statusFilter === "all"
                  ? 'Click "Add Purchase" to get started'
                  : "Try adjusting your filters"}
              </p>
            </div>
          ) : (
            <EMITable purchases={filtered} onPay={setPayingPurchase} onReload={reload} />
          )}
        </CardContent>
      </Card>

      <EMIAddDialog open={showAdd} onClose={() => setShowAdd(false)} onSuccess={reload} />
      <EMIPayDialog
        purchase={payingPurchase}
        open={!!payingPurchase}
        onClose={() => setPayingPurchase(null)}
        onSuccess={reload}
      />
    </div>
  );
};

export default EMIUserManagement;