import { Users, CreditCard, TrendingUp, IndianRupee, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const stats = [
  { title: "Total Investors", value: "1,245", change: "+12%", up: true, icon: TrendingUp, color: "text-emerald-500" },
  { title: "EMI Users", value: "3,872", change: "+8%", up: true, icon: Users, color: "text-primary" },
  { title: "Total Revenue", value: "PKR 42.5L", change: "+18%", up: true, icon: IndianRupee, color: "text-amber-500" },
  { title: "Active EMIs", value: "2,156", change: "-3%", up: false, icon: CreditCard, color: "text-rose-500" },
];

const recentActivities = [
  { user: "Rahul Sharma", action: "New EMI started", amount: "PKR 15,999", time: "2 min ago" },
  { user: "Priya Patel", action: "Investment deposited", amount: "PKR 50,000", time: "15 min ago" },
  { user: "Amit Kumar", action: "EMI payment received", amount: "PKR 2,666", time: "1 hr ago" },
  { user: "Sneha Gupta", action: "New investor signup", amount: "PKR 1,00,000", time: "2 hrs ago" },
  { user: "Vikram Singh", action: "EMI completed", amount: "PKR 18,999", time: "3 hrs ago" },
];

const Overview = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard Overview</h1>
        <p className="text-muted-foreground text-sm">Welcome back, Admin</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="card-shadow">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
                <span className={`text-xs font-medium flex items-center gap-0.5 ${stat.up ? "text-emerald-500" : "text-rose-500"}`}>
                  {stat.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {stat.change}
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">{activity.user}</p>
                    <p className="text-xs text-muted-foreground">{activity.action}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-foreground">{activity.amount}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardHeader>
            <CardTitle className="text-lg">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">EMI Collection Rate</span>
              <span className="text-sm font-semibold text-foreground">94.2%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-primary h-2 rounded-full" style={{ width: "94.2%" }} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Investor Satisfaction</span>
              <span className="text-sm font-semibold text-foreground">91.8%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-emerald-500 h-2 rounded-full" style={{ width: "91.8%" }} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Default Rate</span>
              <span className="text-sm font-semibold text-foreground">2.1%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-rose-500 h-2 rounded-full" style={{ width: "2.1%" }} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Monthly Growth</span>
              <span className="text-sm font-semibold text-foreground">15.4%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-amber-500 h-2 rounded-full" style={{ width: "15.4%" }} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Overview;
