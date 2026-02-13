import { useState } from "react";
import { Search, Filter, MoreHorizontal, Eye, Ban, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const emiUsers = [
  { id: 1, name: "Rahul Sharma", email: "rahul@email.com", phone: "iPhone 15", total: "₹79,999", paid: "₹53,333", remaining: "₹26,666", emis: "8/12", status: "active" },
  { id: 2, name: "Amit Kumar", email: "amit@email.com", phone: "Samsung S24", total: "₹69,999", paid: "₹23,333", remaining: "₹46,666", emis: "4/12", status: "active" },
  { id: 3, name: "Pooja Verma", email: "pooja@email.com", phone: "OnePlus 12", total: "₹49,999", paid: "₹49,999", remaining: "₹0", emis: "12/12", status: "completed" },
  { id: 4, name: "Suresh Yadav", email: "suresh@email.com", phone: "iPhone 14", total: "₹59,999", paid: "₹15,000", remaining: "₹44,999", emis: "3/12", status: "overdue" },
  { id: 5, name: "Meena Das", email: "meena@email.com", phone: "Pixel 8", total: "₹44,999", paid: "₹30,000", remaining: "₹14,999", emis: "8/12", status: "active" },
];

const EMIUserManagement = () => {
  const [search, setSearch] = useState("");

  const filtered = emiUsers.filter(
    (u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.phone.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">EMI User Management</h1>
        <p className="text-muted-foreground text-sm">Track and manage installment users</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">3,872</p>
            <p className="text-xs text-muted-foreground">Total EMI Users</p>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-emerald-500">2,156</p>
            <p className="text-xs text-muted-foreground">Active EMIs</p>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-500">1,432</p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-destructive">284</p>
            <p className="text-xs text-muted-foreground">Overdue</p>
          </CardContent>
        </Card>
      </div>

      <Card className="card-shadow">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">All EMI Users</CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search users..." className="pl-9 w-60" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Button variant="outline" size="icon"><Filter className="h-4 w-4" /></Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Remaining</TableHead>
                <TableHead>EMIs</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{u.phone}</TableCell>
                  <TableCell>{u.total}</TableCell>
                  <TableCell className="text-emerald-500 font-medium">{u.paid}</TableCell>
                  <TableCell className="text-amber-500 font-medium">{u.remaining}</TableCell>
                  <TableCell>{u.emis}</TableCell>
                  <TableCell>
                    <Badge variant={u.status === "active" ? "default" : u.status === "completed" ? "secondary" : "destructive"}>
                      {u.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                        <DropdownMenuItem><CheckCircle className="mr-2 h-4 w-4" />Mark Paid</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive"><Ban className="mr-2 h-4 w-4" />Suspend</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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

export default EMIUserManagement;
