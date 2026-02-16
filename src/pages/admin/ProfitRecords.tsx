import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TrendingUp, ArrowUpRight } from "lucide-react";

const monthlyProfits = [
  { month: "Feb 2026", revenue: "PKR 42,50,000", expenses: "PKR 28,30,000", profit: "PKR 14,20,000", margin: "33.4%" },
  { month: "Jan 2026", revenue: "PKR 38,75,000", expenses: "PKR 25,90,000", profit: "PKR 12,85,000", margin: "33.2%" },
  { month: "Dec 2025", revenue: "PKR 35,20,000", expenses: "PKR 24,10,000", profit: "PKR 11,10,000", margin: "31.5%" },
  { month: "Nov 2025", revenue: "PKR 32,80,000", expenses: "PKR 22,50,000", profit: "PKR 10,30,000", margin: "31.4%" },
  { month: "Oct 2025", revenue: "PKR 30,15,000", expenses: "PKR 21,00,000", profit: "PKR 9,15,000", margin: "30.3%" },
  { month: "Sep 2025", revenue: "PKR 28,40,000", expenses: "PKR 19,80,000", profit: "PKR 8,60,000", margin: "30.3%" },
];

const ProfitRecords = () => {
  return (
    // <div className="space-y-6">
    //   <div>
    //     <h1 className="text-2xl font-bold text-foreground">Profit Records</h1>
    //     <p className="text-muted-foreground text-sm">Monthly revenue, expenses, and profit analysis</p>
    //   </div>

    //   <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
    //     <Card className="card-shadow">
    //       <CardContent className="p-4 text-center">
    //         <p className="text-2xl font-bold text-foreground">PKR 42.5L</p>
    //         <p className="text-xs text-muted-foreground">This Month Revenue</p>
    //       </CardContent>
    //     </Card>
    //     <Card className="card-shadow">
    //       <CardContent className="p-4 text-center">
    //         <TrendingUp className="h-5 w-5 text-emerald-500 mx-auto mb-1" />
    //         <p className="text-2xl font-bold text-emerald-500">PKR 14.2L</p>
    //         <p className="text-xs text-muted-foreground">Net Profit</p>
    //       </CardContent>
    //     </Card>
    //     <Card className="card-shadow">
    //       <CardContent className="p-4 text-center">
    //         <ArrowUpRight className="h-5 w-5 text-amber-500 mx-auto mb-1" />
    //         <p className="text-2xl font-bold text-amber-500">33.4%</p>
    //         <p className="text-xs text-muted-foreground">Profit Margin</p>
    //       </CardContent>
    //     </Card>
    //     <Card className="card-shadow">
    //       <CardContent className="p-4 text-center">
    //         <TrendingUp className="h-5 w-5 text-primary mx-auto mb-1" />
    //         <p className="text-2xl font-bold text-foreground">+10.5%</p>
    //         <p className="text-xs text-muted-foreground">Month-over-Month</p>
    //       </CardContent>
    //     </Card>
    //   </div>

    //   <Card className="card-shadow">
    //     <CardHeader>
    //       <CardTitle className="text-lg">Monthly Breakdown</CardTitle>
    //     </CardHeader>
    //     <CardContent>
    //       <Table>
    //         <TableHeader>
    //           <TableRow>
    //             <TableHead>Month</TableHead>
    //             <TableHead>Revenue</TableHead>
    //             <TableHead>Expenses</TableHead>
    //             <TableHead>Net Profit</TableHead>
    //             <TableHead>Margin</TableHead>
    //           </TableRow>
    //         </TableHeader>
    //         <TableBody>
    //           {monthlyProfits.map((row) => (
    //             <TableRow key={row.month}>
    //               <TableCell className="font-medium">{row.month}</TableCell>
    //               <TableCell>{row.revenue}</TableCell>
    //               <TableCell className="text-muted-foreground">{row.expenses}</TableCell>
    //               <TableCell className="text-emerald-500 font-semibold">{row.profit}</TableCell>
    //               <TableCell className="font-medium">{row.margin}</TableCell>
    //             </TableRow>
    //           ))}
    //         </TableBody>
    //       </Table>
    //     </CardContent>
    //   </Card>
    // </div>
    //COMMING SOON PAGE
    <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
      <h1 className="text-3xl font-bold text-foreground">Profit Records</h1>
      <p className="text-muted-foreground text-sm">This feature is coming soon. Stay tuned!</p>
    </div>
  );
};

export default ProfitRecords;
