import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const Settings = () => {
  const [platformName, setPlatformName] = useState("MobiPay");
  const [adminEmail, setAdminEmail] = useState("admin@mobipay.com");
  const [emiRate, setEmiRate] = useState("12.5");
  const [investorRate, setInvestorRate] = useState("12.5");
  const [maxEmiMonths, setMaxEmiMonths] = useState("12");
  const [notifications, setNotifications] = useState(true);
  const [autoReminders, setAutoReminders] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const handleSave = () => {
    toast.success("Settings saved successfully!");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm">Configure platform settings and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">General Settings</CardTitle>
            <CardDescription>Basic platform configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Platform Name</Label>
              <Input value={platformName} onChange={(e) => setPlatformName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Admin Email</Label>
              <Input value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Financial Settings</CardTitle>
            <CardDescription>EMI and investment rate configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>EMI Interest Rate (%)</Label>
              <Input type="number" value={emiRate} onChange={(e) => setEmiRate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Investor Return Rate (%)</Label>
              <Input type="number" value={investorRate} onChange={(e) => setInvestorRate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Max EMI Tenure (months)</Label>
              <Input type="number" value={maxEmiMonths} onChange={(e) => setMaxEmiMonths(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Notifications</CardTitle>
            <CardDescription>Email and alert preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Email Notifications</p>
                <p className="text-xs text-muted-foreground">Receive email alerts for new signups</p>
              </div>
              <Switch checked={notifications} onCheckedChange={setNotifications} />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Auto EMI Reminders</p>
                <p className="text-xs text-muted-foreground">Send reminders before EMI due dates</p>
              </div>
              <Switch checked={autoReminders} onCheckedChange={setAutoReminders} />
            </div>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">System</CardTitle>
            <CardDescription>Platform system controls</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Maintenance Mode</p>
                <p className="text-xs text-muted-foreground">Temporarily disable the platform</p>
              </div>
              <Switch checked={maintenanceMode} onCheckedChange={setMaintenanceMode} />
            </div>
            <Separator />
            <Button variant="destructive" size="sm" className="w-full">Clear All Cache</Button>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} size="lg" className="font-semibold">Save All Settings</Button>
      </div>
    </div>
  );
};

export default Settings;
