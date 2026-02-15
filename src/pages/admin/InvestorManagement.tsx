import { useState, useEffect } from "react";
import { Search, Plus, MoreHorizontal, Eye, Trash2, Mail, Phone, Calendar, TrendingUp, DollarSign, Briefcase } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import {
  type Investor,
  getInvestors, addInvestor, deleteInvestor, updateInvestor,
  getTotalInvestmentPool, getAvailablePool, formatPKR,
  getInvestorEarnedProfit, getInvestorCapitalDeployed, getPurchasesForInvestor,
} from "@/lib/localStorage";

const InvestorManagement = () => {
  const [search, setSearch] = useState("");
  const [investors, setInvestors] = useState<Investor[]>([]);
  const [selectedInvestor, setSelectedInvestor] = useState<Investor | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  // Add form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");

  const reload = () => setInvestors(getInvestors());
  useEffect(() => { reload(); }, []);

  const filtered = investors.filter(
    (i) => i.name.toLowerCase().includes(search.toLowerCase()) || i.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalPool = getTotalInvestmentPool();
  const availablePool = getAvailablePool();

  const resetForm = () => {
    setName(""); setPhone(""); setEmail(""); setAmount(""); setNotes(""); setStatus("active");
  };

  const handleAdd = () => {
    if (!name || !amount || Number(amount) <= 0) {
      toast.error("Name and valid amount are required");
      return;
    }
    addInvestor({
      name, phone, email,
      amount: Number(amount),
      date: new Date().toISOString().split("T")[0],
      status, notes,
    });
    toast.success("Investor added successfully!");
    resetForm();
    setShowAdd(false);
    reload();
  };

  const handleDelete = (id: string) => {
    deleteInvestor(id);
    toast.success("Investor removed");
    reload();
  };

  const handleToggleStatus = (inv: Investor) => {
    updateInvestor(inv.id, { status: inv.status === "active" ? "inactive" : "active" });
    toast.success("Status updated");
    reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Investor Management</h1>
          <p className="text-muted-foreground text-sm">Manage investors and track capital pool</p>
        </div>
        <Button onClick={() => setShowAdd(true)}><Plus className="mr-2 h-4 w-4" />Add Investor</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{investors.length}</p>
            <p className="text-xs text-muted-foreground">Total Investors</p>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-emerald-500">{formatPKR(totalPool)}</p>
            <p className="text-xs text-muted-foreground">Total Invested</p>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-primary">{formatPKR(availablePool)}</p>
            <p className="text-xs text-muted-foreground">Available Pool</p>
          </CardContent>
        </Card>
        <Card className="card-shadow">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{investors.filter(i => i.status === "active").length}</p>
            <p className="text-xs text-muted-foreground">Active Investors</p>
          </CardContent>
        </Card>
      </div>

      <Card className="card-shadow">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">All Investors</CardTitle>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search investors..." className="pl-9 w-60" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <TrendingUp className="mx-auto h-10 w-10 mb-3 opacity-40" />
              <p className="font-medium">No investors yet</p>
              <p className="text-sm">Click "Add Investor" to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{inv.name}</p>
                        <p className="text-xs text-muted-foreground">{inv.email}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{inv.phone}</TableCell>
                    <TableCell className="font-semibold text-emerald-500">{formatPKR(inv.amount)}</TableCell>
                    <TableCell className="text-muted-foreground">{inv.date}</TableCell>
                    <TableCell>
                      <Badge variant={inv.status === "active" ? "default" : "secondary"}>{inv.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedInvestor(inv)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleStatus(inv)}>
                            {inv.status === "active" ? "Deactivate" : "Activate"}
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(inv.id)}><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add Investor Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Investor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ali Hassan" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+92 300 1234567" />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ali@email.com" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Investment Amount (PKR) *</Label>
              <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 500000" />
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
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." rows={2} />
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => { resetForm(); setShowAdd(false); }}>Cancel</Button>
              <Button onClick={handleAdd}>Add Investor</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Investor Detail Dialog */}
      <Dialog open={!!selectedInvestor} onOpenChange={() => setSelectedInvestor(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Investor Details</DialogTitle>
          </DialogHeader>
          {selectedInvestor && (() => {
            const earnedProfit = getInvestorEarnedProfit(selectedInvestor.id);
            const capitalDeployed = getInvestorCapitalDeployed(selectedInvestor.id);
            const linkedPurchases = getPurchasesForInvestor(selectedInvestor.id);
            return (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full hero-gradient flex items-center justify-center text-primary-foreground font-bold text-lg">
                  {selectedInvestor.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">{selectedInvestor.name}</h3>
                  <Badge variant={selectedInvestor.status === "active" ? "default" : "secondary"}>{selectedInvestor.status}</Badge>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm font-medium">{selectedInvestor.email || "—"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Phone</p>
                    <p className="text-sm font-medium">{selectedInvestor.phone || "—"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Date Added</p>
                    <p className="text-sm font-medium">{selectedInvestor.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Amount Invested</p>
                    <p className="text-sm font-bold text-emerald-500">{formatPKR(selectedInvestor.amount)}</p>
                  </div>
                </div>
              </div>
              <Separator />
              <div className="grid grid-cols-3 gap-3">
                <Card>
                  <CardContent className="p-3 text-center">
                    <DollarSign className="h-4 w-4 mx-auto mb-1 text-emerald-500" />
                    <p className="text-lg font-bold text-emerald-500">{formatPKR(earnedProfit)}</p>
                    <p className="text-[10px] text-muted-foreground">Profit Earned</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 text-center">
                    <Briefcase className="h-4 w-4 mx-auto mb-1 text-primary" />
                    <p className="text-lg font-bold text-primary">{formatPKR(capitalDeployed)}</p>
                    <p className="text-[10px] text-muted-foreground">Capital Deployed</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 text-center">
                    <TrendingUp className="h-4 w-4 mx-auto mb-1 text-amber-500" />
                    <p className="text-lg font-bold text-foreground">{linkedPurchases.length}</p>
                    <p className="text-[10px] text-muted-foreground">Linked Purchases</p>
                  </CardContent>
                </Card>
              </div>
              {linkedPurchases.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 font-semibold">Linked Purchases</p>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {linkedPurchases.map(p => (
                        <div key={p.id} className="flex justify-between items-center text-sm border-b border-border pb-2 last:border-0">
                          <div>
                            <p className="font-medium">{p.customerName}</p>
                            <p className="text-xs text-muted-foreground">{p.itemName} • {p.date}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{formatPKR(p.sellingPrice)}</p>
                            <Badge variant={p.status === "active" ? "default" : "secondary"} className="text-[10px]">{p.status}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
              {selectedInvestor.notes && (
                <>
                  <Separator />
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Notes</p>
                    <p className="text-sm">{selectedInvestor.notes}</p>
                  </div>
                </>
              )}
            </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InvestorManagement;
