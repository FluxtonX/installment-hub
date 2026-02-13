import { useState } from "react";
import { Search, Filter, MoreHorizontal, Eye, Ban, CheckCircle, Mail, Phone as PhoneIcon, Calendar, Smartphone } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const emiUsers = [
  { id: 1, name: "Ahmed Ali", email: "ahmed@email.com", phoneNum: "+92 310 1234567", phone: "iPhone 15", total: "PKR 79,999", paid: "PKR 53,333", remaining: "PKR 26,666", emis: "8/12", emisDone: 8, emisTotal: 12, monthlyEmi: "PKR 6,666", startDate: "Jun 2025", status: "active" },
  { id: 2, name: "Hassan Raza", email: "hassan@email.com", phoneNum: "+92 311 2345678", phone: "Samsung S24", total: "PKR 69,999", paid: "PKR 23,333", remaining: "PKR 46,666", emis: "4/12", emisDone: 4, emisTotal: 12, monthlyEmi: "PKR 5,833", startDate: "Oct 2025", status: "active" },
  { id: 3, name: "Zara Sheikh", email: "zara@email.com", phoneNum: "+92 312 3456789", phone: "OnePlus 12", total: "PKR 49,999", paid: "PKR 49,999", remaining: "PKR 0", emis: "12/12", emisDone: 12, emisTotal: 12, monthlyEmi: "PKR 4,166", startDate: "Feb 2025", status: "completed" },
  { id: 4, name: "Imran Nawaz", email: "imran@email.com", phoneNum: "+92 313 4567890", phone: "iPhone 14", total: "PKR 59,999", paid: "PKR 15,000", remaining: "PKR 44,999", emis: "3/12", emisDone: 3, emisTotal: 12, monthlyEmi: "PKR 5,000", startDate: "Nov 2025", status: "overdue" },
  { id: 5, name: "Nadia Hussain", email: "nadia@email.com", phoneNum: "+92 314 5678901", phone: "Pixel 8", total: "PKR 44,999", paid: "PKR 30,000", remaining: "PKR 14,999", emis: "8/12", emisDone: 8, emisTotal: 12, monthlyEmi: "PKR 3,749", startDate: "Jun 2025", status: "active" },
];

const EMIUserManagement = () => {
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<typeof emiUsers[0] | null>(null);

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
                        <DropdownMenuItem onClick={() => setSelectedUser(u)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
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

      {/* EMI User Detail Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>EMI User Details</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full hero-gradient flex items-center justify-center text-primary-foreground font-bold text-lg">
                  {selectedUser.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">{selectedUser.name}</h3>
                  <Badge variant={selectedUser.status === "active" ? "default" : selectedUser.status === "completed" ? "secondary" : "destructive"}>
                    {selectedUser.status}
                  </Badge>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm font-medium">{selectedUser.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <PhoneIcon className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Phone</p>
                    <p className="text-sm font-medium">{selectedUser.phoneNum}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Device</p>
                    <p className="text-sm font-medium">{selectedUser.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Start Date</p>
                    <p className="text-sm font-medium">{selectedUser.startDate}</p>
                  </div>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">EMI Progress</span>
                  <span className="font-semibold">{selectedUser.emis} EMIs</span>
                </div>
                <Progress value={(selectedUser.emisDone / selectedUser.emisTotal) * 100} className="h-2.5" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-3 text-center">
                    <p className="text-lg font-bold text-foreground">{selectedUser.total}</p>
                    <p className="text-[10px] text-muted-foreground">Total Price</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 text-center">
                    <p className="text-lg font-bold text-emerald-500">{selectedUser.paid}</p>
                    <p className="text-[10px] text-muted-foreground">Paid</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 text-center">
                    <p className="text-lg font-bold text-amber-500">{selectedUser.remaining}</p>
                    <p className="text-[10px] text-muted-foreground">Remaining</p>
                  </CardContent>
                </Card>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Monthly EMI</span>
                <span className="font-semibold">{selectedUser.monthlyEmi}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EMIUserManagement;
