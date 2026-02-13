import { useState } from "react";
import { Search, Filter, MoreHorizontal, Eye, Ban, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const investors = [
  { id: 1, name: "Priya Patel", email: "priya@email.com", invested: "₹5,00,000", returns: "₹62,500", status: "active", joined: "Jan 2025" },
  { id: 2, name: "Sneha Gupta", email: "sneha@email.com", invested: "₹1,00,000", returns: "₹12,500", status: "active", joined: "Feb 2025" },
  { id: 3, name: "Ravi Mehta", email: "ravi@email.com", invested: "₹2,50,000", returns: "₹31,250", status: "active", joined: "Dec 2024" },
  { id: 4, name: "Anita Roy", email: "anita@email.com", invested: "₹75,000", returns: "₹9,375", status: "suspended", joined: "Mar 2025" },
  { id: 5, name: "Karan Joshi", email: "karan@email.com", invested: "₹3,00,000", returns: "₹37,500", status: "active", joined: "Nov 2024" },
  { id: 6, name: "Deepa Nair", email: "deepa@email.com", invested: "₹1,50,000", returns: "₹18,750", status: "inactive", joined: "Oct 2024" },
];

const InvestorManagement = () => {
  const [search, setSearch] = useState("");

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
            <p className="text-2xl font-bold text-emerald-500">₹15.2 Cr</p>
            <p className="text-xs text-muted-foreground">Total Invested</p>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-500">₹1.9 Cr</p>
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
              <Input
                placeholder="Search investors..."
                className="pl-9 w-60"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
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
                        <DropdownMenuItem><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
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
    </div>
  );
};

export default InvestorManagement;
