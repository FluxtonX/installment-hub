import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { getSettings, saveSettings, type PlatformSettings } from "@/lib/localStorage";

const Settings = () => {
  const [settings, setSettings] = useState<PlatformSettings>(getSettings());
  const [notifications, setNotifications] = useState(true);
  const [autoReminders, setAutoReminders] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const update = (key: keyof PlatformSettings, value: string | number) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    saveSettings(settings);
    toast.success("Settings saved successfully!");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm">Configure platform settings, rates, and calculations</p>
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
              <Input value={settings.platformName} onChange={(e) => update("platformName", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Admin Email</Label>
              <Input value={settings.adminEmail} onChange={(e) => update("adminEmail", e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Markup & Selling Settings</CardTitle>
            <CardDescription>Default markup applied when adding new installment purchases</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Default Markup Percentage (%)</Label>
              <Input type="number" value={settings.defaultMarkupPercentage} onChange={(e) => update("defaultMarkupPercentage", Number(e.target.value))} />
              <p className="text-xs text-muted-foreground">Applied when "Percentage" markup type is selected</p>
            </div>
            <div className="space-y-2">
              <Label>Default Fixed Markup (PKR)</Label>
              <Input type="number" value={settings.defaultMarkupFixed} onChange={(e) => update("defaultMarkupFixed", Number(e.target.value))} />
              <p className="text-xs text-muted-foreground">Applied when "Fixed Amount" markup type is selected</p>
            </div>
            <div className="space-y-2">
              <Label>Max Installment Months</Label>
              <Input type="number" value={settings.maxInstallmentMonths} onChange={(e) => update("maxInstallmentMonths", Number(e.target.value))} />
            </div>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Investor Settings</CardTitle>
            <CardDescription>Return rate and profit sharing for investors</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Investor Return Rate (%)</Label>
              <Input type="number" value={settings.investorReturnRate} onChange={(e) => update("investorReturnRate", Number(e.target.value))} />
              <p className="text-xs text-muted-foreground">Percentage of profit shared with investors on each sale</p>
            </div>
            <div className="space-y-2">
              <Label>Default Investor Profit Share (%)</Label>
              <Input type="number" value={settings.defaultInvestorProfitPercent} onChange={(e) => update("defaultInvestorProfitPercent", Number(e.target.value))} min="0" max="100" />
              <p className="text-xs text-muted-foreground">Default % of sale profit given to investors (can be changed per purchase)</p>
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
      </div>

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
          <Button variant="destructive" size="sm" onClick={() => { localStorage.clear(); toast.success("All data cleared"); }}>
            Clear All Data
          </Button>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} size="lg" className="font-semibold">Save All Settings</Button>
      </div>
    </div>
  );
};

export default Settings;
