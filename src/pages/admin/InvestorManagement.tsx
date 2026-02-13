import { useState } from "react";
import { Search, Filter, MoreHorizontal, Eye, Ban, CheckCircle, X, Mail, Phone, Calendar, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const investors = [
  { id: 1, name: "Ali Hassan", email: "ali@email.com", phone: "+92 300 1234567", invested: "PKR 5,00,000", returns: "PKR 62,500", status: "active", joined: "Jan 2025", plan: "12 Months", returnRate: "12.5%", totalDevicesFunded: 8 },
  { id: 2, name: "Fatima Khan", email: "fatima@email.com", phone: "+92 301 2345678", invested: "PKR 1,00,000", returns: "PKR 12,500", status: "active", joined: "Feb 2025", plan: "6 Months", returnRate: "12.5%", totalDevicesFunded: 2 },
  { id: 3, name: "Usman Raza", email: "usman@email.com", phone: "+92 302 3456789", invested: "PKR 2,50,000", returns: "PKR 31,250", status: "active", joined: "Dec 2024", plan: "12 Months", returnRate: "12.5%", totalDevicesFunded: 4 },
  { id: 4, name: "Ayesha Malik", email: "ayesha@email.com", phone: "+92 303 4567890", invested: "PKR 75,000", returns: "PKR 9,375", status: "suspended", joined: "Mar 2025", plan: "6 Months", returnRate: "12.5%", totalDevicesFunded: 1 },
  { id: 5, name: "Bilal Ahmed", email: "bilal@email.com", phone: "+92 304 5678901", invested: "PKR 3,00,000", returns: "PKR 37,500", status: "active", joined: "Nov 2024", plan: "12 Months", returnRate: "12.5%", totalDevicesFunded: 5 },
  { id: 6, name: "Sana Noor", email: "sana@email.com", phone: "+92 305 6789012", invested: "PKR 1,50,000", returns: "PKR 18,750", status: "inactive", joined: "Oct 2024", plan: "9 Months", returnRate: "12.5%", totalDevicesFunded: 3 },
];

const InvestorManagement = () => {
  const [search, setSearch] = useState("");
  const [selectedInvestor, setSelectedInvestor] = useState<typeof investors[0] | null>(null);

  const filtered = investors.filter(
    (i) => i.name.toLowerCase().includes(search.toLowerCase()) || i.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Investor Management</h1>
        <p className="text-muted-foreground text-sm">Manage and monitor all investors</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">1,245</p>
            <p className="text-xs text-muted-foreground">Total Investors</p>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-emerald-500">PKR 15.2 Cr</p>
            <p className="text-xs text-muted-foreground">Total Invested</p>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-500">PKR 1.9 Cr</p>
            <p className="text-xs text-muted-foreground">Returns Paid</p>
          </CardContent>
        </Card>
      </div>

      <Card className="card-shadow">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">All Investors</CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search investors..." className="pl-9 w-60" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <Button variant="outline" size="icon"><Filter className="h-4 w-4" /></Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Invested</TableHead>
                <TableHead>Returns</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-medium">{inv.name}</TableCell>
                  <TableCell className="text-muted-foreground">{inv.email}</TableCell>
                  <TableCell className="font-semibold">{inv.invested}</TableCell>
                  <TableCell className="text-emerald-500 font-medium">{inv.returns}</TableCell>
                  <TableCell>
                    <Badge variant={inv.status === "active" ? "default" : inv.status === "suspended" ? "destructive" : "secondary"}>
                      {inv.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{inv.joined}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setSelectedInvestor(inv)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                        <DropdownMenuItem><CheckCircle className="mr-2 h-4 w-4" />Activate</DropdownMenuItem>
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

      {/* Investor Detail Dialog */}
      <Dialog open={!!selectedInvestor} onOpenChange={() => setSelectedInvestor(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Investor Details</DialogTitle>
          </DialogHeader>
          {selectedInvestor && (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full hero-gradient flex items-center justify-center text-primary-foreground font-bold text-lg">
                  {selectedInvestor.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">{selectedInvestor.name}</h3>
                  <Badge variant={selectedInvestor.status === "active" ? "default" : selectedInvestor.status === "suspended" ? "destructive" : "secondary"}>
                    {selectedInvestor.status}
                  </Badge>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm font-medium">{selectedInvestor.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Phone</p>
                    <p className="text-sm font-medium">{selectedInvestor.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Joined</p>
                    <p className="text-sm font-medium">{selectedInvestor.joined}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Return Rate</p>
                    <p className="text-sm font-medium">{selectedInvestor.returnRate}</p>
                  </div>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-3 text-center">
                    <p className="text-lg font-bold text-foreground">{selectedInvestor.invested}</p>
                    <p className="text-[10px] text-muted-foreground">Total Invested</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 text-center">
                    <p className="text-lg font-bold text-emerald-500">{selectedInvestor.returns}</p>
                    <p className="text-[10px] text-muted-foreground">Returns Earned</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 text-center">
                    <p className="text-lg font-bold text-primary">{selectedInvestor.totalDevicesFunded}</p>
                    <p className="text-[10px] text-muted-foreground">Devices Funded</p>
                  </CardContent>
                </Card>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Investment Plan</span>
                <span className="font-medium">{selectedInvestor.plan}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InvestorManagement;
