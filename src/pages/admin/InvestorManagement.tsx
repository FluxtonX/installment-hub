// import { useState, useEffect } from "react";
// import { Search, Plus, MoreHorizontal, Eye, Trash2, Mail, Phone, Calendar as CalendarIcon, TrendingUp, DollarSign, Briefcase , Download, ArrowUpCircle, ArrowDownCircle, RefreshCw,Wallet, Pencil} from "lucide-react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// import { Calendar  } from "@/components/ui/calendar";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Label } from "@/components/ui/label";
// import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
// import { Separator } from "@/components/ui/separator";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue ,} from "@/components/ui/select";
// import { Textarea } from "@/components/ui/textarea";
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
// import { toast } from "sonner";
// import { format } from "date-fns";
// import { cn } from "@/lib/utils";
// import {
//   type Investor,
//   getInvestors, addInvestor, deleteInvestor, updateInvestor,
//   getTotalInvestmentPool, getAvailablePool, formatPKR,
//   getInvestorEarnedProfit, getInvestorCapitalDeployed, getPurchasesForInvestor,
//   getTransactionsForInvestor, reinvestProfit, increaseInvestment, decreaseInvestment, withdrawProfit, hasFullWithdrawalInMonth, getMonthlyWithdrawals ,
//   getInvestorMonthlyProfits, formatMonth, // ADD THESE 
// } from "@/lib/localStorage";



// const InvestorManagement = () => {
//   const [search, setSearch] = useState("");
//   const [investors, setInvestors] = useState<Investor[]>([]);
//   const [selectedInvestor, setSelectedInvestor] = useState<Investor | null>(null);
//   const [showAdd, setShowAdd] = useState(false);

//   // Add form state
//   const [name, setName] = useState("");
//   const [phone, setPhone] = useState("");
//   const [email, setEmail] = useState("");
//   const [amount, setAmount] = useState("");
//   const [notes, setNotes] = useState("");
//   const [status, setStatus] = useState<"active" | "inactive">("active");
//   const [receipt, setReceipt] = useState<string>("");
//   const [showReinvest, setShowReinvest] = useState(false);
//   const [showIncrease, setShowIncrease] = useState(false);
//   const [showDecrease, setShowDecrease] = useState(false);
//   const [transactionAmount, setTransactionAmount] = useState("");
//   const [transactionNotes, setTransactionNotes] = useState("");
//   const [transactionReceipt, setTransactionReceipt] = useState("");
//   const [currentInvestor, setCurrentInvestor] = useState<Investor | null>(null);
//   const [showWithdraw, setShowWithdraw] = useState(false);
//   const [withdrawType, setWithdrawType] = useState<"full" | "custom">("full");
//   const [withdrawDate, setWithdrawDate] = useState<Date>(new Date());
//   const [showEdit, setShowEdit] = useState(false);
// const [editingInvestor, setEditingInvestor] = useState<Investor | null>(null);
// const [editName, setEditName] = useState("");
// const [editPhone, setEditPhone] = useState("");
// const [editEmail, setEditEmail] = useState("");
// const [editAmount, setEditAmount] = useState("");
// const [editNotes, setEditNotes] = useState("");
// const [editStatus, setEditStatus] = useState<"active" | "inactive">("active");
// const [editReceipt, setEditReceipt] = useState<string>("");
// const [investorDate, setInvestorDate] = useState<Date>(new Date())
// const [agreementFile, setAgreementFile] = useState<string>("");
// const [editAgreementFile, setEditAgreementFile] = useState<string>("");
// const [editProfitCycleDays, setEditProfitCycleDays] = useState<number>(30);
// const [editProfitDate, setEditProfitDate] = useState<string>("");
// const [profitDate, setProfitDate] = useState<Date>(() => {
//   const d = new Date();
//   d.setDate(d.getDate() + 30);
//   return d;
// });

// const handleAgreementFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//   const file = e.target.files?.[0];
//   if (file) {
//     if (file.size > 5 * 1024 * 1024) { toast.error("File size should be less than 5MB"); return; }
//     const reader = new FileReader();
//     reader.onloadend = () => setAgreementFile(reader.result as string);
//     reader.readAsDataURL(file);
//   }
// };

// const handleEditAgreementFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//   const file = e.target.files?.[0];
//   if (file) {
//     if (file.size > 5 * 1024 * 1024) { toast.error("File size should be less than 5MB"); return; }
//     const reader = new FileReader();
//     reader.onloadend = () => setEditAgreementFile(reader.result as string);
//     reader.readAsDataURL(file);
//   }
// };

//   const reload = () => setInvestors(getInvestors());
//   useEffect(() => { reload(); }, []);

//   // ADD THE HELPER FUNCTION RIGHT HERE
//   const getLastWithdrawal = (investorId: string) => {
//     const transactions = getTransactionsForInvestor(investorId);
//     const withdrawals = transactions.filter(t => t.type === 'withdraw').sort((a, b) => 
//       new Date(b.date).getTime() - new Date(a.date).getTime()
//     );
//     return withdrawals[0] || null;
//   };

// const getInvestorDaysStatus = (inv: Investor | null) => {
//   if (!inv) return { profitUnlocked: false, daysRemaining: 30, profitDate: "" };

//   const today = new Date();
//   today.setHours(0, 0, 0, 0);

//   if (!inv.profitDate) {
//     const joinDate = new Date(inv.date);
//     const profitStart = new Date(joinDate);
//     profitStart.setDate(profitStart.getDate() + 30);
//     const daysRemaining = Math.ceil((profitStart.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
//     const profitUnlocked = today >= profitStart;
//     return { profitUnlocked, daysRemaining: Math.max(0, daysRemaining), profitDate: profitStart.toISOString().split('T')[0] };
//   }

//   const profitDate = new Date(inv.profitDate);
//   profitDate.setHours(0, 0, 0, 0);
//   const daysRemaining = Math.ceil((profitDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
//   const profitUnlocked = today >= profitDate;
//   return { profitUnlocked, daysRemaining: Math.max(0, daysRemaining), profitDate: inv.profitDate };
// };
//   const filtered = investors.filter(
//     (i) => i.name.toLowerCase().includes(search.toLowerCase()) || i.email.toLowerCase().includes(search.toLowerCase())
//   );

//   const totalPool = getTotalInvestmentPool();
//   const availablePool = getAvailablePool();

// const resetForm = () => {
//   setName(""); setPhone(""); setEmail(""); setAmount(""); setNotes(""); setStatus("active");
//   setReceipt(""); setAgreementFile(); setInvestorDate(new Date());
//   const d = new Date(); d.setDate(d.getDate() + 30);
//   setProfitDate(d);
// };
// const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//   const file = e.target.files?.[0];
//   if (file) {
//     if (file.size > 5 * 1024 * 1024) { // 5MB limit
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

//  const handleAdd = () => {
//   if (!name || !amount || Number(amount) <= 0) {
//     toast.error("Name and valid amount are required");
//     return;
//   }
// addInvestor({
//   name, phone, email,
//   amount: Number(amount),
//   initialAmount: Number(amount),
//   date: format(investorDate, "yyyy-MM-dd"),
//   profitDate: format(profitDate, "yyyy-MM-dd"),
//   status, notes, receipt, agreementFile,
// });
//   toast.success("Investor added successfully!");
//   resetForm();
//   setShowAdd(false);
//   reload();
// };

//   const handleDelete = (id: string) => {
//     deleteInvestor(id);
//     toast.success("Investor removed");
//     reload();
//   };

//   const handleToggleStatus = (inv: Investor) => {
//     updateInvestor(inv.id, { status: inv.status === "active" ? "inactive" : "active" });
//     toast.success("Status updated");
//     reload();
//   };

//   const openEdit = (inv: Investor) => {
//   setEditingInvestor(inv);
//   setEditName(inv.name);
//   setEditPhone(inv.phone);
//   setEditEmail(inv.email);
//   setEditAmount(String(inv.amount));
//   setEditNotes(inv.notes);
//   setEditStatus(inv.status);
//   setEditReceipt(inv.receipt || "");
//     setEditAgreementFile(inv.agreementFile || "");
// setEditProfitDate(inv.profitDate || "");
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

// const handleEdit = () => {
//   if (!editingInvestor || !editName || !editAmount || Number(editAmount) <= 0) {
//     toast.error("Name and valid amount are required");
//     return;
//   }
// updateInvestor(editingInvestor.id, {
//   name: editName, phone: editPhone, email: editEmail,
//   amount: Number(editAmount), notes: editNotes, status: editStatus,
//   receipt: editReceipt, agreementFile: editAgreementFile,
//   profitDate: editProfitDate, // replaces profitCycleDays
// });
//   toast.success("Investor updated successfully!");
//   setShowEdit(false);
//   setEditingInvestor(null);
//   reload();
// };

//   const handleReinvest = () => {
//   if (!currentInvestor || !transactionAmount || Number(transactionAmount) <= 0) {
//     toast.error("Valid amount is required");
//     return;
//   }
  
//   const earnedProfit = getInvestorEarnedProfit(currentInvestor.id);
//   if (Number(transactionAmount) > earnedProfit) {
//     toast.error("Cannot reinvest more than earned profit!");
//     return;
//   }
  
//   reinvestProfit(currentInvestor.id, Number(transactionAmount), transactionReceipt);
//   toast.success("Profit reinvested successfully!");
//   setTransactionAmount("");
//   setTransactionNotes("");
//   setTransactionReceipt("");
//   setShowReinvest(false);
//   reload();
// };

// const handleWithdraw = () => {
//   if (!currentInvestor || !transactionAmount || Number(transactionAmount) <= 0) {
//     toast.error("Valid amount is required");
//     return;
//   }
  
//   const earnedProfit = getInvestorEarnedProfit(currentInvestor.id);
//   if (Number(transactionAmount) > earnedProfit) {
//     toast.error("Cannot withdraw more than earned profit!");
//     return;
//   }

//   const selectedMonth = format(withdrawDate, 'yyyy-MM');
  
//   // Check if full withdrawal already exists for this month
//   if (withdrawType === "full" && hasFullWithdrawalInMonth(currentInvestor.id, selectedMonth)) {
//     toast.error("Full withdrawal already made for this month!");
//     return;
//   }

//   // Check if custom withdrawal would exceed available profit for the month
//   if (withdrawType === "custom") {
//     const monthlyWithdrawals = getMonthlyWithdrawals(currentInvestor.id, selectedMonth);
//     if (monthlyWithdrawals + Number(transactionAmount) > earnedProfit) {
//       toast.error("This withdrawal would exceed available profit!");
//       return;
//     }
//   }
  
//   withdrawProfit(
//     currentInvestor.id, 
//     Number(transactionAmount), 
//     withdrawType,
//     format(withdrawDate, 'yyyy-MM-dd'),
//     transactionNotes, 
//     transactionReceipt
//   );
//   toast.success("Profit withdrawn successfully!");
//   setTransactionAmount("");
//   setTransactionNotes("");
//   setTransactionReceipt("");
//   setWithdrawDate(new Date());
//   setWithdrawType("full");
//   setShowWithdraw(false);
//   reload();
// };
// const handleIncrease = () => {
//   if (!currentInvestor || !transactionAmount || Number(transactionAmount) <= 0) {
//     toast.error("Valid amount is required");
//     return;
//   }
  
//   increaseInvestment(currentInvestor.id, Number(transactionAmount), transactionNotes, transactionReceipt);
//   toast.success("Investment increased successfully!");
//   setTransactionAmount("");
//   setTransactionNotes("");
//   setTransactionReceipt("");
//   setShowIncrease(false);
//   reload();
// };

// const handleDecrease = () => {
//   if (!currentInvestor || !transactionAmount || Number(transactionAmount) <= 0) {
//     toast.error("Valid amount is required");
//     return;
//   }
  
//   if (Number(transactionAmount) > currentInvestor.amount) {
//     toast.error("Cannot decrease more than current investment!");
//     return;
//   }
  
//   decreaseInvestment(currentInvestor.id, Number(transactionAmount), transactionNotes, transactionReceipt);
//   toast.success("Investment decreased successfully!");
//   setTransactionAmount("");
//   setTransactionNotes("");
//   setTransactionReceipt("");
//   setShowDecrease(false);
//   reload();
// };



// const handleTransactionFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//   const file = e.target.files?.[0];
//   if (file) {
//     if (file.size > 5 * 1024 * 1024) {
//       toast.error("File size should be less than 5MB");
//       return;
//     }
//     const reader = new FileReader();
//     reader.onloadend = () => {
//       setTransactionReceipt(reader.result as string);
//     };
//     reader.readAsDataURL(file);
//   }
// };

// const printReceipt = (transaction: any, investorName: string) => {
//   const printWindow = window.open('', '_blank');
//   if (!printWindow) return;
  
//   const getTransactionTitle = () => {
//     if (transaction.type === 'reinvest') return 'Reinvestment';
//     if (transaction.type === 'increase') return 'Increase';
//     if (transaction.type === 'decrease') return 'Decrease';
//     if (transaction.type === 'withdraw') return `Profit Withdrawal (${transaction.withdrawType === 'full' ? 'Full' : 'Custom'})`;
//     return transaction.type;
//   };
  
//   const receiptHTML = `
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <title>Receipt - ${transaction.type}</title>
//       <style>
//         body { font-family: Arial, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; }
//         .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 20px; }
//         .header h1 { margin: 0; font-size: 24px; }
//         .header p { margin: 5px 0; color: #666; }
//         .content { margin: 20px 0; }
//         .row { display: flex; justify-content: space-between; margin: 10px 0; padding: 10px; background: #f5f5f5; }
//         .row.highlight { background: #e8f5e9; font-weight: bold; font-size: 18px; }
//         .label { font-weight: bold; }
//         .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666; }
//         .receipt-image { margin: 20px 0; text-align: center; }
//         .receipt-image img { max-width: 100%; border: 1px solid #ddd; }
//         @media print { button { display: none; } }
//       </style>
//     </head>
//     <body>
//       <div class="header">
//         <h1>Investment ${getTransactionTitle()} Receipt</h1>
//         <p>Date: ${transaction.date}</p>
//         <p>Receipt ID: ${transaction.id}</p>
//       </div>
//       <div class="content">
//         <div class="row">
//           <span class="label">Investor Name:</span>
//           <span>${investorName}</span>
//         </div>
//         <div class="row">
//           <span class="label">Transaction Type:</span>
//           <span style="text-transform: capitalize;">${getTransactionTitle()}</span>
//         </div>
//         <div class="row highlight">
//           <span class="label">Amount:</span>
//           <span>PKR ${transaction.amount.toLocaleString()}</span>
//         </div>
//         ${transaction.notes ? `
//         <div class="row">
//           <span class="label">Notes:</span>
//           <span>${transaction.notes}</span>
//         </div>
//         ` : ''}
//         ${transaction.receipt ? `
//         <div class="receipt-image">
//           <p class="label">Attached Receipt:</p>
//           <img src="${transaction.receipt}" alt="Receipt" />
//         </div>
//         ` : ''}
//       </div>
//       <div class="footer">
//         <p>This is a computer-generated receipt</p>
//         <p>Generated on ${new Date().toLocaleString()}</p>
//         <button onclick="window.print()" style="margin-top: 20px; padding: 10px 20px; background: #000; color: #fff; border: none; cursor: pointer;">Print Receipt</button>
//       </div>
//     </body>
//     </html>
//   `;
  
//   printWindow.document.write(receiptHTML);
//   printWindow.document.close();
// };

//   return (
//     <div className="space-y-6">
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-foreground">Investor Management</h1>
//           <p className="text-muted-foreground text-sm">Manage investors and track capital pool</p>
//         </div>
//         <Button onClick={() => setShowAdd(true)}><Plus className="mr-2 h-4 w-4" />Add Investor</Button>
//       </div>

//       <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
//         <Card className="card-shadow">
//           <CardContent className="p-4 text-center">
//             <p className="text-2xl font-bold text-foreground">{investors.length}</p>
//             <p className="text-xs text-muted-foreground">Total Investors</p>
//           </CardContent>
//         </Card>
//         <Card className="card-shadow">
//           <CardContent className="p-4 text-center">
//             <p className="text-2xl font-bold text-emerald-500">{formatPKR(totalPool)}</p>
//             <p className="text-xs text-muted-foreground">Total Invested</p>
//           </CardContent>
//         </Card>
//         <Card className="card-shadow">
//           <CardContent className="p-4 text-center">
//             <p className="text-2xl font-bold text-primary">{formatPKR(availablePool)}</p>
//             <p className="text-xs text-muted-foreground">Available Pool</p>
//           </CardContent>
//         </Card>
//         <Card className="card-shadow">
//           <CardContent className="p-4 text-center">
//             <p className="text-2xl font-bold text-foreground">{investors.filter(i => i.status === "active").length}</p>
//             <p className="text-xs text-muted-foreground">Active Investors</p>
//           </CardContent>
//         </Card>
//       </div>

//       <Card className="card-shadow">
//         <CardHeader className="flex flex-row items-center justify-between">
//           <CardTitle className="text-lg">All Investors</CardTitle>
//           <div className="relative">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//             <Input placeholder="Search investors..." className="pl-9 w-60" value={search} onChange={(e) => setSearch(e.target.value)} />
//           </div>
//         </CardHeader>
//         <CardContent>
//           {filtered.length === 0 ? (
//             <div className="text-center py-12 text-muted-foreground">
//               <TrendingUp className="mx-auto h-10 w-10 mb-3 opacity-40" />
//               <p className="font-medium">No investors yet</p>
//               <p className="text-sm">Click "Add Investor" to get started</p>
//             </div>
//           ) : (
//             <Table>
//               <TableHeader>
//                 <TableRow>
//                   <TableHead>Name</TableHead>
//                   <TableHead>Phone</TableHead>
//                   <TableHead>Amount</TableHead>
//                   <TableHead>Date</TableHead>
//                   <TableHead>Profit Status</TableHead>

//                   <TableHead>Status</TableHead>
//                 <TableHead>Receipt</TableHead>
// <TableHead>Agreement</TableHead> {/* ADD THIS */}
//                       <TableHead>Last Withdrawal</TableHead> {/* ADD THIS */}
//                   <TableHead className="w-12"></TableHead>
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {filtered.map((inv) => (
//                   <TableRow key={inv.id}>
//                     <TableCell>
//                       <div>
//                         <p className="font-medium">{inv.name}</p>
//                         <p className="text-xs text-muted-foreground">{inv.email}</p>
//                       </div>
//                     </TableCell>
//                     <TableCell className="text-muted-foreground">{inv.phone}</TableCell>
//                     <TableCell className="font-semibold text-emerald-500">{formatPKR(inv.amount)}</TableCell>
//                     <TableCell className="text-muted-foreground">{inv.date}</TableCell>
// <TableCell>
//   {(() => {
//     const ds = getInvestorDaysStatus(inv);
//     return (
//       <div>
//         <Badge className={ds.profitUnlocked ? 'bg-emerald-500 text-white text-[10px]' : 'text-[10px]'} variant={ds.profitUnlocked ? 'default' : 'secondary'}>
//           {ds.profitUnlocked ? 'Active' : 'Pending'}
//         </Badge>
//         <p className="text-[10px] text-muted-foreground mt-0.5">{ds.profitDate}</p>
//       </div>
//     );
//   })()}
// </TableCell>
//                     <TableCell>
//   <Badge variant={inv.status === "active" ? "default" : "secondary"}>{inv.status}</Badge>
// </TableCell>
// <TableCell>
//   {inv.receipt ? (
//     <a
//       href={inv.receipt}
//       download={`receipt-${inv.name}.${inv.receipt.startsWith('data:image') ? 'png' : 'pdf'}`}
//     >
//       <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
//         <Download className="h-3 w-3" />
//         Receipt
//       </Button>
//     </a>
//   ) : (
//     <span className="text-xs text-muted-foreground">—</span>
//   )}
// </TableCell>
// <TableCell>
//   {inv.agreementFile ? (
//     inv.agreementFile.startsWith('data:image') ? (
//       <a href={inv.agreementFile} download={`agreement-${inv.name}.png`}>
//         <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
//           <Download className="h-3 w-3" />
//           Agreement
//         </Button>
//       </a>
//   ) : (
//       <a href={inv.agreementFile} download={`agreement-${inv.name}.pdf`}>
//         <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
//           <Download className="h-3 w-3" />
//           Agreement
//         </Button>
//       </a>
//     )
//   ) : (
//     <span className="text-xs text-muted-foreground">—</span>
//   )}
// </TableCell>
// <TableCell>
//   {(() => {
//     const lastWithdraw = getLastWithdrawal(inv.id);
//     if (!lastWithdraw) return <span className="text-xs text-muted-foreground">—</span>;
    
//     return (
//       <div>
//         <p className="text-xs font-medium">{formatPKR(lastWithdraw.amount)}</p>
//         <p className="text-xs text-muted-foreground">
//           {format(new Date(lastWithdraw.date), 'MMM yyyy')}
//           {lastWithdraw.withdrawType === 'full' && (
//             <Badge variant="secondary" className="ml-1 text-[9px] px-1 py-0">Full</Badge>
//           )}
//         </p>
//       </div>
//     );
//   })()}
// </TableCell>

//                     <TableCell>
//                       <DropdownMenu>
//                         <DropdownMenuTrigger asChild>
//                           <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
//                         </DropdownMenuTrigger>
//                  <DropdownMenuContent align="end">
//  <DropdownMenuItem onClick={() => setSelectedInvestor(inv)}>
//   <Eye className="mr-2 h-4 w-4" />View Details
// </DropdownMenuItem>
// <DropdownMenuItem onClick={() => openEdit(inv)}>  {/* ADD THIS */}
//   <Pencil className="mr-2 h-4 w-4" />Edit Investor
// </DropdownMenuItem>
//   <DropdownMenuItem onClick={() => {
//     setCurrentInvestor(inv);
//     setShowWithdraw(true);
//   }}>
//     <Wallet className="mr-2 h-4 w-4" />Withdraw Profit
//   </DropdownMenuItem>
//   <DropdownMenuItem onClick={() => {
//     setCurrentInvestor(inv);
//     setShowReinvest(true);
//   }}>
//     <RefreshCw className="mr-2 h-4 w-4" />Reinvest Profit
//   </DropdownMenuItem>
//   <DropdownMenuItem onClick={() => {
//     setCurrentInvestor(inv);
//     setShowIncrease(true);
//   }}>
//     <ArrowUpCircle className="mr-2 h-4 w-4" />Increase Investment
//   </DropdownMenuItem>
//   <DropdownMenuItem onClick={() => {
//     setCurrentInvestor(inv);
//     setShowDecrease(true);
//   }}>
//     <ArrowDownCircle className="mr-2 h-4 w-4" />Decrease Investment
//   </DropdownMenuItem>
//   <DropdownMenuItem onClick={() => handleToggleStatus(inv)}>
//     {inv.status === "active" ? "Deactivate" : "Activate"}
//   </DropdownMenuItem>
//   <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(inv.id)}>
//     <Trash2 className="mr-2 h-4 w-4" />Delete
//   </DropdownMenuItem>
// </DropdownMenuContent>
//                       </DropdownMenu>
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               </TableBody>
//             </Table>
//           )}
//         </CardContent>
//       </Card>

//   {/* Add Investor Dialog */}
//       <Dialog open={showAdd} onOpenChange={setShowAdd}>
//         <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
//           <DialogHeader>
//             <DialogTitle>Add New Investor</DialogTitle>
//           </DialogHeader>
//           <div className="space-y-4 overflow-y-auto flex-1 pr-2">
//             <div className="space-y-2">
//               <Label>Full Name *</Label>
//               <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ali Hassan" />
//             </div>
//             <div className="grid grid-cols-2 gap-3">
//               <div className="space-y-2">
//                 <Label>Phone</Label>
//                 <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+92 300 1234567" />
//               </div>
//               <div className="space-y-2">
//                 <Label>Email</Label>
//                 <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ali@email.com" />
//               </div>
//             </div>
//             <div className="space-y-2">
//               <Label>Investment Amount (PKR) *</Label>
//               <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 500000" />
//             </div>
//             <div className="space-y-2">
//               <Label>Status</Label>
//               <Select value={status} onValueChange={(v: "active" | "inactive") => setStatus(v)}>
//                 <SelectTrigger><SelectValue /></SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="active">Active</SelectItem>
//                   <SelectItem value="inactive">Inactive</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>
//             <div className="space-y-2">
//   <Label>Joining Date</Label>
//   <Popover>
//     <PopoverTrigger asChild>
//       <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
//         <CalendarIcon className="mr-2 h-4 w-4" />
//         {format(investorDate, "PPP")}
//       </Button>
//     </PopoverTrigger>
//     <PopoverContent className="w-auto p-0" align="start">
//       <Calendar mode="single" selected={investorDate} onSelect={(d) => d && setInvestorDate(d)} initialFocus />
//     </PopoverContent>
//   </Popover>
// </div>

// <div className="space-y-2">
//   <Label>Profit Start Date</Label>
//   <Popover>
//     <PopoverTrigger asChild>
//       <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
//         <CalendarIcon className="mr-2 h-4 w-4" />
//         {format(profitDate, "PPP")}
//       </Button>
//     </PopoverTrigger>
//     <PopoverContent className="w-auto p-0" align="start">
//       <Calendar mode="single" selected={profitDate} onSelect={(d) => d && setProfitDate(d)} initialFocus />
//     </PopoverContent>
//   </Popover>
//   <p className="text-xs text-muted-foreground">Profit activates on this date (default: 30 days from today)</p>
// </div>
//             <div className="space-y-2">
//               <Label>Notes</Label>
//               <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." rows={2} />
//             </div>
//            <div className="grid grid-cols-2 gap-3">
//   <div className="space-y-2">
//     <Label>Receipt (Image/PDF)</Label>
//     <Input type="file" accept="image/*,.pdf" onChange={handleFileChange} className="cursor-pointer" />
//     {receipt && (
//       receipt.startsWith('data:image') 
//         ? <img src={receipt} alt="Receipt" className="h-20 w-20 object-cover rounded border mt-1" />
//         : <p className="text-xs text-emerald-500 mt-1">✓ PDF uploaded</p>
//     )}
//   </div>
// <div className="space-y-2">
//   <Label>Agreement (Image/PDF)</Label>
//   <Input
//     type="file"
//     accept="image/*,.pdf"
//     onChange={handleAgreementFileChange}
//     className="cursor-pointer"
//   />
//   {agreementFile && (
//     <div className="mt-2 relative w-fit">
//       {agreementFile.startsWith('data:image')
//         ? <img src={agreementFile} alt="Agreement" className="h-20 w-20 object-cover rounded border" />
//         : <p className="text-xs text-emerald-500">✓ PDF uploaded</p>
//       }
//       <Button size="icon" variant="destructive" className="absolute -top-2 -right-2 h-5 w-5"
//         onClick={() => setAgreementFile("")}>
//         <Trash2 className="h-3 w-3" />
//       </Button>
//     </div>
//   )}
// </div>
// </div>
//           </div>
//           <div className="flex gap-2 justify-end pt-4 border-t">
//             <Button variant="outline" onClick={() => { resetForm(); setShowAdd(false); }}>Cancel</Button>
//             <Button onClick={handleAdd}>Add Investor</Button>
//           </div>
//         </DialogContent>
//       </Dialog>
//       {/* Edit Investor Dialog */}
//       <Dialog open={showEdit} onOpenChange={setShowEdit}>
//         <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
//           <DialogHeader>
//             <DialogTitle>Edit Investor</DialogTitle>
//           </DialogHeader>
//           {editingInvestor && (
//             <>
//               <div className="space-y-4 overflow-y-auto flex-1 pr-2">
//                 <div className="space-y-2">
//                   <Label>Full Name *</Label>
//                   <Input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="e.g. Ali Hassan" />
//                 </div>
//                 <div className="grid grid-cols-2 gap-3">
//                   <div className="space-y-2">
//                     <Label>Phone</Label>
//                     <Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} placeholder="+92 300 1234567" />
//                   </div>
//                   <div className="space-y-2">
//                     <Label>Email</Label>
//                     <Input value={editEmail} onChange={(e) => setEditEmail(e.target.value)} placeholder="ali@email.com" />
//                   </div>
//                 </div>
//                 <div className="space-y-2">
//                   <Label>Investment Amount (PKR) *</Label>
//                   <Input type="number" value={editAmount} onChange={(e) => setEditAmount(e.target.value)} placeholder="e.g. 500000" />
//                 </div>
//                 <div className="space-y-2">
//                   <Label>Status</Label>
//                   <Select value={editStatus} onValueChange={(v: "active" | "inactive") => setEditStatus(v)}>
//                     <SelectTrigger><SelectValue /></SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="active">Active</SelectItem>
//                       <SelectItem value="inactive">Inactive</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>

// <div className="space-y-2">
//   <Label>Profit Start Date</Label>
//   <Popover>
//     <PopoverTrigger asChild>
//       <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
//         <CalendarIcon className="mr-2 h-4 w-4" />
//         {editProfitDate ? format(new Date(editProfitDate), "PPP") : "Pick a date"}
//       </Button>
//     </PopoverTrigger>
//     <PopoverContent className="w-auto p-0" align="start">
//       <Calendar
//         mode="single"
//         selected={editProfitDate ? new Date(editProfitDate) : undefined}
//         onSelect={(d) => d && setEditProfitDate(format(d, "yyyy-MM-dd"))}
//         initialFocus
//       />
//     </PopoverContent>
//   </Popover>
//   <p className="text-xs text-muted-foreground">Change when profit activates for this investor</p>
// </div>
//                 <div className="space-y-2">
//                   <Label>Notes</Label>
//                   <Textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Optional notes..." rows={2} />
//                 </div>
//             <div className="space-y-2">
//   <Label>Receipt</Label>
//   <Input
//     type="file"
//     accept="image/*"
//     onChange={handleEditFileChange}
//     className="cursor-pointer"
//   />
//   {editReceipt && (
//     <div className="mt-2 relative w-fit">
//       <img src={editReceipt} alt="Receipt preview" className="h-20 w-20 object-cover rounded border" />
//       <Button
//         size="icon"
//         variant="destructive"
//         className="absolute -top-2 -right-2 h-5 w-5"
//         onClick={() => setEditReceipt("")}
//       >
//         <Trash2 className="h-3 w-3" />
//       </Button>
//     </div>
//   )}
// </div>

// {editAgreementFile && (
//   <div className="space-y-2">
//     <Label>Agreement (View Only)</Label>
//     <div className="flex items-center gap-2 p-2 bg-muted/50 rounded border">
//       {editAgreementFile.startsWith('data:image') ? (
//         <>
//           <img src={editAgreementFile} alt="Agreement" className="h-10 w-10 object-cover rounded" />
//           <a href={editAgreementFile} download={`agreement-${editName}.png`}>
//             <Button variant="outline" size="sm" className="gap-1 h-7 text-xs">
//               <Download className="h-3 w-3" />Download
//             </Button>
//           </a>
//         </>
//       ) : (
//         <>
//           <p className="text-xs text-muted-foreground flex-1">PDF Agreement attached</p>
//           <a href={editAgreementFile} target="_blank" rel="noopener noreferrer">
//             <Button variant="outline" size="sm" className="gap-1 h-7 text-xs">
//               <Eye className="h-3 w-3" />View PDF
//             </Button>
//           </a>
//         </>
//       )}
//     </div>
//   </div>
// )}
//               </div>
//               <div className="flex gap-2 justify-end pt-4 border-t">
//                 <Button variant="outline" onClick={() => { setShowEdit(false); setEditingInvestor(null); }}>Cancel</Button>
//                 <Button onClick={handleEdit}>Save Changes</Button>
//               </div>
//             </>
//           )}
//         </DialogContent>
//       </Dialog>


//       {/* Reinvest Profit Dialog */}
//       <Dialog open={showReinvest} onOpenChange={setShowReinvest}>
//         <DialogContent className="sm:max-w-md">
//           <DialogHeader>
//             <DialogTitle>Reinvest Profit</DialogTitle>
//           </DialogHeader>
//           {currentInvestor && (
//             <div className="space-y-4">
//               <div className="bg-muted/50 rounded-lg p-3">
//                 <p className="text-sm text-muted-foreground">Investor: <span className="font-bold text-foreground">{currentInvestor.name}</span></p>
//                 <p className="text-sm text-muted-foreground">Available Profit: <span className="font-bold text-emerald-500">{formatPKR(getInvestorEarnedProfit(currentInvestor.id))}</span></p>
//               </div>
//               <div className="space-y-2">
//                 <Label>Reinvest Amount (PKR) *</Label>
//                 <Input 
//                   type="number" 
//                   value={transactionAmount} 
//                   onChange={(e) => setTransactionAmount(e.target.value)} 
//                   placeholder="Enter amount to reinvest"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label>Receipt (Optional)</Label>
//                 <Input 
//                   type="file" 
//                   accept="image/*" 
//                   onChange={handleTransactionFileChange}
//                   className="cursor-pointer"
//                 />
//                 {transactionReceipt && (
//                   <div className="mt-2">
//                     <img src={transactionReceipt} alt="Receipt preview" className="h-20 w-20 object-cover rounded border" />
//                   </div>
//                 )}
//               </div>
//               <div className="flex gap-2 justify-end pt-2">
//                 <Button variant="outline" onClick={() => {
//                   setShowReinvest(false);
//                   setTransactionAmount("");
//                   setTransactionReceipt("");
//                 }}>Cancel</Button>
//                 <Button onClick={handleReinvest}>Reinvest</Button>
//               </div>
//             </div>
//           )}
//         </DialogContent>
//       </Dialog>

//       {/* Increase Investment Dialog */}
//       <Dialog open={showIncrease} onOpenChange={setShowIncrease}>
//         <DialogContent className="sm:max-w-md">
//           <DialogHeader>
//             <DialogTitle>Increase Investment</DialogTitle>
//           </DialogHeader>
//           {currentInvestor && (
//             <div className="space-y-4">
//               <div className="bg-muted/50 rounded-lg p-3">
//                 <p className="text-sm text-muted-foreground">Investor: <span className="font-bold text-foreground">{currentInvestor.name}</span></p>
//                 <p className="text-sm text-muted-foreground">Current Investment: <span className="font-bold text-primary">{formatPKR(currentInvestor.amount)}</span></p>
//               </div>
//               <div className="space-y-2">
//                 <Label>Additional Amount (PKR) *</Label>
//                 <Input 
//                   type="number" 
//                   value={transactionAmount} 
//                   onChange={(e) => setTransactionAmount(e.target.value)} 
//                   placeholder="Enter additional amount"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label>Notes</Label>
//                 <Textarea 
//                   value={transactionNotes} 
//                   onChange={(e) => setTransactionNotes(e.target.value)} 
//                   placeholder="Optional notes..." 
//                   rows={2}
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label>Receipt (Optional)</Label>
//                 <Input 
//                   type="file" 
//                   accept="image/*" 
//                   onChange={handleTransactionFileChange}
//                   className="cursor-pointer"
//                 />
//                 {transactionReceipt && (
//                   <div className="mt-2">
//                     <img src={transactionReceipt} alt="Receipt preview" className="h-20 w-20 object-cover rounded border" />
//                   </div>
//                 )}
//               </div>
//               <div className="flex gap-2 justify-end pt-2">
//                 <Button variant="outline" onClick={() => {
//                   setShowIncrease(false);
//                   setTransactionAmount("");
//                   setTransactionNotes("");
//                   setTransactionReceipt("");
//                 }}>Cancel</Button>
//                 <Button onClick={handleIncrease}>Increase</Button>
//               </div>
//             </div>
//           )}
//         </DialogContent>
//       </Dialog>

//       {/* Decrease Investment Dialog */}
//       <Dialog open={showDecrease} onOpenChange={setShowDecrease}>
//         <DialogContent className="sm:max-w-md">
//           <DialogHeader>
//             <DialogTitle>Decrease Investment</DialogTitle>
//           </DialogHeader>
//           {currentInvestor && (
//             <div className="space-y-4">
//               <div className="bg-muted/50 rounded-lg p-3">
//                 <p className="text-sm text-muted-foreground">Investor: <span className="font-bold text-foreground">{currentInvestor.name}</span></p>
//                 <p className="text-sm text-muted-foreground">Current Investment: <span className="font-bold text-primary">{formatPKR(currentInvestor.amount)}</span></p>
//               </div>
//               <div className="space-y-2">
//                 <Label>Decrease Amount (PKR) *</Label>
//                 <Input 
//                   type="number" 
//                   value={transactionAmount} 
//                   onChange={(e) => setTransactionAmount(e.target.value)} 
//                   placeholder="Enter amount to decrease"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label>Notes</Label>
//                 <Textarea 
//                   value={transactionNotes} 
//                   onChange={(e) => setTransactionNotes(e.target.value)} 
//                   placeholder="Reason for decrease..." 
//                   rows={2}
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label>Receipt (Optional)</Label>
//                 <Input 
//                   type="file" 
//                   accept="image/*" 
//                   onChange={handleTransactionFileChange}
//                   className="cursor-pointer"
//                 />
//                 {transactionReceipt && (
//                   <div className="mt-2">
//                     <img src={transactionReceipt} alt="Receipt preview" className="h-20 w-20 object-cover rounded border" />
//                   </div>
//                 )}
//               </div>
//               <div className="flex gap-2 justify-end pt-2">
//                 <Button variant="outline" onClick={() => {
//                   setShowDecrease(false);
//                   setTransactionAmount("");
//                   setTransactionNotes("");
//                   setTransactionReceipt("");
//                 }}>Cancel</Button>
//                 <Button onClick={handleDecrease} variant="destructive">Decrease</Button>
//               </div>
//             </div>
//           )}
//         </DialogContent>
//       </Dialog>

// {/* Withdraw Profit Dialog */}
//       <Dialog open={showWithdraw} onOpenChange={setShowWithdraw}>
//         <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
//           <DialogHeader>
//             <DialogTitle>Withdraw Profit</DialogTitle>
//           </DialogHeader>
//           {currentInvestor && (
//             <>
//               <div className="space-y-4 overflow-y-auto flex-1 pr-2">
//                 <div className="bg-muted/50 rounded-lg p-3">
//                   <p className="text-sm text-muted-foreground">Investor: <span className="font-bold text-foreground">{currentInvestor.name}</span></p>
//                   <p className="text-sm text-muted-foreground">Available Profit: <span className="font-bold text-emerald-500">{formatPKR(getInvestorEarnedProfit(currentInvestor.id))}</span></p>
//                   <p className="text-sm text-muted-foreground">
//                     This Month Withdrawn: <span className="font-bold text-amber-500">
//                       {formatPKR(getMonthlyWithdrawals(currentInvestor.id, format(withdrawDate, 'yyyy-MM')))}
//                     </span>
//                   </p>
//                 </div>

//                 <div className="space-y-2">
//                   <Label>Withdrawal Type</Label>
//                   <Select value={withdrawType} onValueChange={(v: "full" | "custom") => {
//                     setWithdrawType(v);
//                     if (v === "full") {
//                       setTransactionAmount(getInvestorEarnedProfit(currentInvestor.id).toString());
//                     }
//                   }}>
//                     <SelectTrigger><SelectValue /></SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="full">Full Withdrawal (All Profit)</SelectItem>
//                       <SelectItem value="custom">Custom Amount</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>

//                 <div className="space-y-2">
//                   <Label>Withdrawal Date *</Label>
//                   <Popover>
//                     <PopoverTrigger asChild>
//                       <Button
//                         variant="outline"
//                         className={cn(
//                           "w-full justify-start text-left font-normal",
//                           !withdrawDate && "text-muted-foreground"
//                         )}
//                       >
//                         <CalendarIcon className="mr-2 h-4 w-4" />
//                         {withdrawDate ? format(withdrawDate, "PPP") : <span>Pick a date</span>}
//                       </Button>
//                     </PopoverTrigger>
//                     <PopoverContent className="w-auto p-0" align="start">
//                       <Calendar
//                         mode="single"
//                         selected={withdrawDate}
//                         onSelect={(date) => date && setWithdrawDate(date)}
//                         initialFocus
//                       />
//                     </PopoverContent>
//                   </Popover>
//                   {hasFullWithdrawalInMonth(currentInvestor.id, format(withdrawDate, 'yyyy-MM')) && (
//                     <p className="text-xs text-destructive">⚠️ Full withdrawal already made for this month!</p>
//                   )}
//                 </div>

//                 <div className="space-y-2">
//                   <Label>Withdrawal Amount (PKR) *</Label>
//                   <Input 
//                     type="number" 
//                     value={transactionAmount} 
//                     onChange={(e) => setTransactionAmount(e.target.value)} 
//                     placeholder="Enter amount to withdraw"
//                     disabled={withdrawType === "full"}
//                   />
//                   {withdrawType === "full" && (
//                     <p className="text-xs text-muted-foreground">Full profit will be withdrawn</p>
//                   )}
//                 </div>

//                 <div className="space-y-2">
//                   <Label>Notes</Label>
//                   <Textarea 
//                     value={transactionNotes} 
//                     onChange={(e) => setTransactionNotes(e.target.value)} 
//                     placeholder="Optional notes..." 
//                     rows={2}
//                   />
//                 </div>

//                 <div className="space-y-2">
//                   <Label>Receipt (Optional)</Label>
//                   <Input 
//                     type="file" 
//                     accept="image/*" 
//                     onChange={handleTransactionFileChange}
//                     className="cursor-pointer"
//                   />
//                   {transactionReceipt && (
//                     <div className="mt-2">
//                       <img src={transactionReceipt} alt="Receipt preview" className="h-20 w-20 object-cover rounded border" />
//                     </div>
//                   )}
//                 </div>
//               </div>
//               <div className="flex gap-2 justify-end pt-4 border-t">
//                 <Button variant="outline" onClick={() => {
//                   setShowWithdraw(false);
//                   setTransactionAmount("");
//                   setTransactionNotes("");
//                   setTransactionReceipt("");
//                   setWithdrawDate(new Date());
//                   setWithdrawType("full");
//                 }}>Cancel</Button>
//                 <Button onClick={handleWithdraw} disabled={
//                   withdrawType === "full" && hasFullWithdrawalInMonth(currentInvestor.id, format(withdrawDate, 'yyyy-MM'))
//                 }>Withdraw</Button>
//               </div>
//             </>
//           )}
//         </DialogContent>
//       </Dialog>

//    {/* Investor Detail Dialog */}
//       <Dialog open={!!selectedInvestor} onOpenChange={() => setSelectedInvestor(null)}>
//         <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col">
//           <DialogHeader>
//             <DialogTitle>Investor Details</DialogTitle>
//           </DialogHeader>
//           {selectedInvestor && (() => {
//             const earnedProfit = getInvestorEarnedProfit(selectedInvestor.id);
//             const capitalDeployed = getInvestorCapitalDeployed(selectedInvestor.id);
//             const linkedPurchases = getPurchasesForInvestor(selectedInvestor.id);
//             return (
//             <div className="space-y-5 overflow-y-auto flex-1 pr-2">
//               <div className="flex items-center gap-4">
//                 <div className="h-14 w-14 rounded-full hero-gradient flex items-center justify-center text-primary-foreground font-bold text-lg">
//                   {selectedInvestor.name.split(" ").map(n => n[0]).join("")}
//                 </div>
//                 <div>
//                   <h3 className="text-lg font-bold text-foreground">{selectedInvestor.name}</h3>
//                   <Badge variant={selectedInvestor.status === "active" ? "default" : "secondary"}>{selectedInvestor.status}</Badge>
//                 </div>
//               </div>
//               <Separator />
//               <div className="grid grid-cols-2 gap-4">
//                 <div className="flex items-center gap-2">
//                   <Mail className="h-4 w-4 text-muted-foreground" />
//                   <div>
//                     <p className="text-xs text-muted-foreground">Email</p>
//                     <p className="text-sm font-medium">{selectedInvestor.email || "—"}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <Phone className="h-4 w-4 text-muted-foreground" />
//                   <div>
//                     <p className="text-xs text-muted-foreground">Phone</p>
//                     <p className="text-sm font-medium">{selectedInvestor.phone || "—"}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <CalendarIcon className="h-4 w-4 text-muted-foreground" />
//                   <div>
//                     <p className="text-xs text-muted-foreground">Date Added</p>
//                     <p className="text-sm font-medium">{selectedInvestor.date}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <TrendingUp className="h-4 w-4 text-muted-foreground" />
//                   <div>
//                     <p className="text-xs text-muted-foreground">Amount Invested</p>
//                     <p className="text-sm font-bold text-emerald-500">{formatPKR(selectedInvestor.amount)}</p>
//                   </div>
//                 </div>
//               </div>
//               <Separator />
//               <div className="grid grid-cols-3 gap-3">
//                 <Card>
//                   <CardContent className="p-3 text-center">
//                     <DollarSign className="h-4 w-4 mx-auto mb-1 text-emerald-500" />
//                     <p className="text-lg font-bold text-emerald-500">{formatPKR(earnedProfit)}</p>
//                     <p className="text-[10px] text-muted-foreground">Profit Earned</p>
//                   </CardContent>
//                 </Card>
//                 <Card>
//                   <CardContent className="p-3 text-center">
//                     <Briefcase className="h-4 w-4 mx-auto mb-1 text-primary" />
//                     <p className="text-lg font-bold text-primary">{formatPKR(capitalDeployed)}</p>
//                     <p className="text-[10px] text-muted-foreground">Capital Deployed</p>
//                   </CardContent>
//                 </Card>
//                 <Card>
//                   <CardContent className="p-3 text-center">
//                     <TrendingUp className="h-4 w-4 mx-auto mb-1 text-amber-500" />
//                     <p className="text-lg font-bold text-foreground">{linkedPurchases.length}</p>
//                     <p className="text-[10px] text-muted-foreground">Linked Purchases</p>
//                   </CardContent>
//                 </Card>
//               </div>
// {(() => {
//   const ds = getInvestorDaysStatus(selectedInvestor);
//   return (
//     <>
//       <Separator />
//       <div className="bg-muted/50 rounded-lg p-3">
//         <p className="text-xs font-semibold text-muted-foreground mb-2">Profit Status</p>
//         <div className="flex items-center justify-between">
//           <div>
//             <p className="text-sm font-medium">
//               {ds.profitUnlocked ? 'Profit is Active' : `Activates in ${ds.daysRemaining} day(s)`}
//             </p>
//             <p className="text-xs text-muted-foreground">Profit Date: {ds.profitDate}</p>
//           </div>
//           <Badge className={ds.profitUnlocked ? 'bg-emerald-500 text-white' : ''} variant={ds.profitUnlocked ? 'default' : 'secondary'}>
//             {ds.profitUnlocked ? 'Active' : 'Pending'}
//           </Badge>
//         </div>
//         {!ds.profitUnlocked && (
//           <div className="mt-3">
//             <div className="w-full bg-muted rounded-full h-2">
//               <div
//                 className="bg-primary h-2 rounded-full transition-all"
//                 style={{ width: `${Math.min(100, Math.max(0, 100 - (ds.daysRemaining / 30) * 100))}%` }}
//               />
//             </div>
//           </div>
//         )}
//       </div>
//     </>
//   );
// })()}
//        {selectedInvestor.receipt && (
//   <>
//     <Separator />
//     <div>
//       <p className="text-xs text-muted-foreground mb-2 font-semibold">Receipt</p>
//       {selectedInvestor.receipt.startsWith('data:image') ? (
//         <>
//           <img src={selectedInvestor.receipt} alt="Receipt" className="max-w-full h-auto rounded border max-h-64 object-contain" />
//           <a href={selectedInvestor.receipt} download={`receipt-${selectedInvestor.name}.png`} className="mt-2 inline-block">
//             <Button variant="outline" size="sm" className="gap-1"><Download className="h-3 w-3" />Download Receipt</Button>
//           </a>
//         </>
//       ) : (
//         <a href={selectedInvestor.receipt} download={`receipt-${selectedInvestor.name}.pdf`}>
//           <Button variant="outline" size="sm" className="gap-1"><Download className="h-3 w-3" />Download Receipt</Button>
//         </a>
//       )}
//     </div>
//   </>
// )}

//               {selectedInvestor.agreementFile && (
//   <>
//     <Separator />
//     <div>
//       <p className="text-xs text-muted-foreground mb-2 font-semibold">Agreement</p>
//    {selectedInvestor.agreementFile.startsWith('data:image') ? (
//   <>
//     <img src={selectedInvestor.agreementFile} alt="Agreement" className="max-w-full h-auto rounded border max-h-64 object-contain" />
//     <a href={selectedInvestor.agreementFile} download={`agreement-${selectedInvestor.name}.png`} className="mt-2 inline-block">
//       <Button variant="outline" size="sm" className="gap-1"><Download className="h-3 w-3" />Download</Button>
//     </a>
//   </>
// ) : (
//   <a href={selectedInvestor.agreementFile} download={`agreement-${selectedInvestor.name}.pdf`}>
//     <Button variant="outline" size="sm" className="gap-1"><Download className="h-3 w-3" />Download Agreement</Button>
//   </a>
// )}
//     </div>
//   </>
// )}
//               {/* ADD TRANSACTION HISTORY */}
//               {(() => {
//                 const transactions = getTransactionsForInvestor(selectedInvestor.id);
//                 if (transactions.length > 0) {
//                   return (
//                     <>
//                       <Separator />
//                       <div>
//                         <p className="text-xs text-muted-foreground mb-2 font-semibold">Transaction History</p>
//                         <div className="space-y-2 max-h-60 overflow-y-auto">
//                           {transactions.map(t => (
//                             <div key={t.id} className="flex justify-between items-center text-sm border-b border-border pb-2 last:border-0">
//                             <div>
//   <p className="font-medium capitalize flex items-center gap-2">
//     {t.type === 'reinvest' && <RefreshCw className="h-3 w-3" />}
//     {t.type === 'increase' && <ArrowUpCircle className="h-3 w-3 text-emerald-500" />}
//     {t.type === 'decrease' && <ArrowDownCircle className="h-3 w-3 text-red-500" />}
//     {t.type === 'withdraw' && <Wallet className="h-3 w-3 text-amber-500" />}
//     {t.type === 'withdraw' ? `Withdraw (${t.withdrawType})` : t.type}
//   </p>
//   <p className="text-xs text-muted-foreground">{t.date} {t.notes && `• ${t.notes}`}</p>
// </div>
//                               <div className="text-right flex items-center gap-2">
//                                 <div>
//                                   <p className={`font-semibold ${t.type === 'decrease' ? 'text-red-500' : 'text-emerald-500'}`}>
//                                     {t.type === 'decrease' ? '-' : '+'}{formatPKR(t.amount)}
//                                   </p>
//                                   {t.receipt && <Badge variant="outline" className="text-[10px]">Has Receipt</Badge>}
//                                 </div>
//                                 <Button 
//                                   size="icon" 
//                                   variant="ghost" 
//                                   className="h-7 w-7"
//                                   onClick={() => printReceipt(t, selectedInvestor.name)}
//                                 >
//                                   <Download className="h-3 w-3" />
//                                 </Button>
//                               </div>
//                             </div>
//                           ))}
//                         </div>
//                       </div>
//                     </>
//                   );
//                 }
//                 return null;
//               })()}
// {/* ADD MONTHLY PROFIT SECTION */}
// {(() => {
//   const monthlyProfits = getInvestorMonthlyProfits(selectedInvestor.id, 6);
//   if (monthlyProfits.length > 0) {
//     return (
//       <>
//         <Separator />
//         <div>
//           <p className="text-xs text-muted-foreground mb-2 font-semibold">Monthly Profit Breakdown</p>
//           <div className="space-y-2 max-h-60 overflow-y-auto">
//             {monthlyProfits.map(mp => (
//               <div key={mp.month} className="flex justify-between items-center text-sm border-b border-border pb-2 last:border-0">
//                 <div>
//                   <p className="font-medium">{formatMonth(mp.month)}</p>
//                   <p className="text-xs text-muted-foreground">{mp.purchaseCount} purchases</p>
//                 </div>
//                 <p className="font-semibold text-emerald-500">{formatPKR(mp.profit)}</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </>
//     );
//   }
//   return null;
// })()}

//               {linkedPurchases.length > 0 && (
//                 <>
//                   <Separator />
//                   <div>
//                     <p className="text-xs text-muted-foreground mb-2 font-semibold">Linked Purchases</p>
//                     <div className="space-y-2 max-h-40 overflow-y-auto">
//                       {linkedPurchases.map(p => (
//                         <div key={p.id} className="flex justify-between items-center text-sm border-b border-border pb-2 last:border-0">
//                           <div>
//                             <p className="font-medium">{p.customerName}</p>
//                             <p className="text-xs text-muted-foreground">{p.itemName} • {p.date}</p>
//                           </div>
//                           <div className="text-right">
//                             <p className="font-semibold">{formatPKR(p.sellingPrice)}</p>
//                             <Badge variant={p.status === "active" ? "default" : "secondary"} className="text-[10px]">{p.status}</Badge>
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 </>
//               )}
//               {selectedInvestor.notes && (
//                 <>
//                   <Separator />
//                   <div>
//                     <p className="text-xs text-muted-foreground mb-1">Notes</p>
//                     <p className="text-sm">{selectedInvestor.notes}</p>
//                   </div>
//                 </>
//               )}
//             </div>
//             );
//           })()}
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// };

// export default InvestorManagement;
import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  type Investor, getInvestors, addInvestor, deleteInvestor, updateInvestor,
  getTotalInvestmentPool, getAvailablePool, formatPKR,
} from "@/lib/localStorage";
import { InvestorList } from "@/features/investor/components/InvestorList";
import { InvestorDetailDialog } from "@/features/investor/components/InvestorDetailDialog";
import { TransactionDialog, type TxType } from "@/features/investor/components/TransactionDialogs";

// ─── Investor Form Dialog (Add + Edit combined) ───────────────────────────────
const InvestorFormDialog = ({
  open, onClose, onSuccess, editingInvestor,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingInvestor: Investor | null;
}) => {
  const isEdit = !!editingInvestor;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [receipt, setReceipt] = useState("");
  const [agreementFile, setAgreementFile] = useState("");
  const [investorDate, setInvestorDate] = useState<Date>(new Date());
  const [profitDate, setProfitDate] = useState<Date>(() => {
    const d = new Date(); d.setDate(d.getDate() + 30); return d;
  });
  const [profitDateStr, setProfitDateStr] = useState("");

  useEffect(() => {
    if (open) {
      if (editingInvestor) {
        setName(editingInvestor.name);
        setPhone(editingInvestor.phone);
        setEmail(editingInvestor.email);
        setAmount(String(editingInvestor.amount));
        setNotes(editingInvestor.notes);
        setStatus(editingInvestor.status);
        setReceipt(editingInvestor.receipt || "");
        setAgreementFile(editingInvestor.agreementFile || "");
        setProfitDateStr(editingInvestor.profitDate || "");
      } else {
        setName(""); setPhone(""); setEmail(""); setAmount("");
        setNotes(""); setStatus("active"); setReceipt(""); setAgreementFile("");
        setInvestorDate(new Date());
        const d = new Date(); d.setDate(d.getDate() + 30);
        setProfitDate(d); setProfitDateStr("");
      }
    }
  }, [open, editingInvestor]);

  const handleFile = (setter: (v: string) => void) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) { toast.error("Max 5MB"); return; }
      const reader = new FileReader();
      reader.onloadend = () => setter(reader.result as string);
      reader.readAsDataURL(file);
    };

  const handleSubmit = () => {
    if (!name || !amount || Number(amount) <= 0) {
      toast.error("Name and valid amount required"); return;
    }
    if (isEdit && editingInvestor) {
      updateInvestor(editingInvestor.id, {
        name, phone, email, amount: Number(amount),
        notes, status, receipt, agreementFile,
        profitDate: profitDateStr,
      });
      toast.success("Investor updated!");
    } else {
      addInvestor({
        name, phone, email,
        amount: Number(amount),
        initialAmount: Number(amount),
        date: format(investorDate, "yyyy-MM-dd"),
        profitDate: format(profitDate, "yyyy-MM-dd"),
        status, notes, receipt, agreementFile,
      });
      toast.success("Investor added!");
    }
    onClose(); onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Investor" : "Add New Investor"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 overflow-y-auto flex-1 pr-2">

          <div className="space-y-2">
            <Label>Full Name *</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ali Hassan" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+92 300 1234567" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="ali@email.com" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Investment Amount (PKR) *</Label>
            <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 500000" />
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={(v: "active" | "inactive") => setStatus(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {!isEdit && (
            <div className="space-y-2">
              <Label>Joining Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                    <CalendarIcon className="mr-2 h-4 w-4" />{format(investorDate, "PPP")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={investorDate}
                    onSelect={d => d && setInvestorDate(d)} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          )}

          <div className="space-y-2">
            <Label>Profit Start Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-full justify-start text-left font-normal")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {isEdit
                    ? (profitDateStr ? format(new Date(profitDateStr), "PPP") : "Pick a date")
                    : format(profitDate, "PPP")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                {isEdit
                  ? <Calendar mode="single"
                      selected={profitDateStr ? new Date(profitDateStr) : undefined}
                      onSelect={d => d && setProfitDateStr(format(d, "yyyy-MM-dd"))}
                      initialFocus />
                  : <Calendar mode="single"
                      selected={profitDate}
                      onSelect={d => d && setProfitDate(d)}
                      initialFocus />}
              </PopoverContent>
            </Popover>
            <p className="text-xs text-muted-foreground">
              Profit activates on this date (default: 30 days)
            </p>
          </div>

          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Optional notes..." rows={2} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Receipt (Image/PDF)</Label>
              <Input type="file" accept="image/*,.pdf"
                onChange={handleFile(setReceipt)} className="cursor-pointer" />
              {receipt && (
                receipt.startsWith("data:image")
                  ? <img src={receipt} alt="Receipt" className="h-14 w-14 object-cover rounded border mt-1" />
                  : <p className="text-xs text-emerald-500 mt-1">✓ PDF</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Agreement (Image/PDF)</Label>
              <Input type="file" accept="image/*,.pdf"
                onChange={handleFile(setAgreementFile)} className="cursor-pointer" />
              {agreementFile && (
                agreementFile.startsWith("data:image")
                  ? <img src={agreementFile} alt="Agreement" className="h-14 w-14 object-cover rounded border mt-1" />
                  : <p className="text-xs text-emerald-500 mt-1">✓ PDF</p>
              )}
            </div>
          </div>

        </div>
        <div className="flex gap-2 justify-end pt-4 border-t">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>{isEdit ? "Save Changes" : "Add Investor"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
const InvestorManagement = () => {
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [search, setSearch] = useState("");
  const [viewInvestor, setViewInvestor] = useState<Investor | null>(null);
  const [editInvestor, setEditInvestor] = useState<Investor | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [txInvestor, setTxInvestor] = useState<Investor | null>(null);
  const [txType, setTxType] = useState<TxType>("withdraw");
  const [showTx, setShowTx] = useState(false);

  const reload = () => setInvestors(getInvestors());
  useEffect(() => { reload(); }, []);

  const handleTransaction = (inv: Investor, type: TxType) => {
    setTxInvestor(inv); setTxType(type); setShowTx(true);
  };

  const handleToggleStatus = (inv: Investor) => {
    updateInvestor(inv.id, { status: inv.status === "active" ? "inactive" : "active" });
    toast.success("Status updated");
    reload();
  };

  const handleDelete = (id: string) => {
    deleteInvestor(id);
    toast.success("Investor removed");
    reload();
  };

  const filtered = investors.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalPool = getTotalInvestmentPool();
  const availablePool = getAvailablePool();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Investor Management</h1>
          <p className="text-muted-foreground text-sm">Manage investors and track capital pool</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" />Add Investor
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Investors", value: String(investors.length), color: "text-foreground" },
          { label: "Total Invested", value: formatPKR(totalPool), color: "text-emerald-500" },
          { label: "Available Pool", value: formatPKR(availablePool), color: "text-primary" },
          { label: "Active Investors", value: String(investors.filter(i => i.status === "active").length), color: "text-amber-500" },
        ].map(s => (
          <Card key={s.label} className="card-shadow">
            <CardContent className="p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <InvestorList
        investors={filtered}
        search={search}
        onSearchChange={setSearch}
        onView={setViewInvestor}
        onEdit={inv => { setEditInvestor(inv); setShowEdit(true); }}
        onTransaction={handleTransaction}
        onToggleStatus={handleToggleStatus}
        onDelete={handleDelete}
      />

      <InvestorFormDialog
        open={showForm}
        onClose={() => setShowForm(false)}
        onSuccess={reload}
        editingInvestor={null}
      />
      <InvestorFormDialog
        open={showEdit}
        onClose={() => { setShowEdit(false); setEditInvestor(null); }}
        onSuccess={reload}
        editingInvestor={editInvestor}
      />
      <InvestorDetailDialog
        investor={viewInvestor}
        open={!!viewInvestor}
        onClose={() => setViewInvestor(null)}
      />
      <TransactionDialog
        investor={txInvestor}
        open={showTx}
        type={txType}
        onClose={() => { setShowTx(false); setTxInvestor(null); }}
        onSuccess={reload}
      />
    </div>
  );
};

export default InvestorManagement;