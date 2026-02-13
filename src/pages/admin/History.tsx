import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const history = [
  { id: "TXN001", user: "Rahul Sharma", type: "EMI Payment", amount: "₹6,666", date: "13 Feb 2026", status: "success" },
  { id: "TXN002", user: "Priya Patel", type: "Investment", amount: "₹50,000", date: "13 Feb 2026", status: "success" },
  { id: "TXN003", user: "Amit Kumar", type: "EMI Payment", amount: "₹5,833", date: "12 Feb 2026", status: "failed" },
  { id: "TXN004", user: "Sneha Gupta", type: "Return Payout", amount: "₹12,500", date: "12 Feb 2026", status: "success" },
  { id: "TXN005", user: "Suresh Yadav", type: "EMI Payment", amount: "₹5,000", date: "11 Feb 2026", status: "pending" },
  { id: "TXN006", user: "Karan Joshi", type: "Investment", amount: "₹1,00,000", date: "11 Feb 2026", status: "success" },
  { id: "TXN007", user: "Pooja Verma", type: "EMI Completed", amount: "₹4,166", date: "10 Feb 2026", status: "success" },
  { id: "TXN008", user: "Deepa Nair", type: "Return Payout", amount: "₹18,750", date: "10 Feb 2026", status: "success" },
];

const History = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Transaction History</h1>
        <p className="text-muted-foreground text-sm">Complete record of all platform transactions</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">12,456</p>
            <p className="text-xs text-muted-foreground">Total Transactions</p>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-emerald-500">96.2%</p>
            <p className="text-xs text-muted-foreground">Success Rate</p>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-500">₹8.4 Cr</p>
            <p className="text-xs text-muted-foreground">Total Volume</p>
          </CardContent>
        </Card>
      </div>

      <Card className="card-shadow">
        <CardHeader>
          <CardTitle className="text-lg">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction ID</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.map((txn) => (
                <TableRow key={txn.id}>
                  <TableCell className="font-mono text-xs">{txn.id}</TableCell>
                  <TableCell className="font-medium">{txn.user}</TableCell>
                  <TableCell>{txn.type}</TableCell>
                  <TableCell className="font-semibold">{txn.amount}</TableCell>
                  <TableCell className="text-muted-foreground">{txn.date}</TableCell>
                  <TableCell>
                    <Badge variant={txn.status === "success" ? "default" : txn.status === "failed" ? "destructive" : "secondary"}>
                      {txn.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default History;
