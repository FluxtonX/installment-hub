import { useState } from "react";
import { Link } from "react-router-dom";
import { Smartphone, Mail, Lock, User, ShieldCheck, TrendingUp, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";

const roles = [
  {
    value: "installment_user",
    label: "Buy on EMI",
    description: "Purchase phones on installments",
    icon: Phone,
  },
  {
    value: "investor",
    label: "Investor",
    description: "Invest & earn returns",
    icon: TrendingUp,
  },
  {
    value: "admin",
    label: "Admin",
    description: "Manage the platform",
    icon: ShieldCheck,
  },
];

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("installment_user");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Account created as ${roles.find(r => r.value === role)?.label}! Backend will be connected soon.`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 font-bold text-2xl text-foreground">
            <Smartphone className="h-7 w-7 text-primary" />
            MobiPay
          </Link>
          <h2 className="mt-6 text-2xl font-bold text-foreground">Create your account</h2>
          <p className="mt-1 text-sm text-muted-foreground">Start your journey today</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card p-8 rounded-2xl card-shadow space-y-5">
          {/* Role Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">I want to</Label>
            <RadioGroup value={role} onValueChange={setRole} className="grid grid-cols-3 gap-3">
              {roles.map((r) => (
                <label
                  key={r.value}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 cursor-pointer transition-all text-center ${
                    role === r.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <RadioGroupItem value={r.value} className="sr-only" />
                  <r.icon className={`h-5 w-5 ${role === r.value ? "text-primary" : "text-muted-foreground"}`} />
                  <span className={`text-xs font-semibold ${role === r.value ? "text-primary" : "text-foreground"}`}>
                    {r.label}
                  </span>
                  <span className="text-[10px] text-muted-foreground leading-tight">{r.description}</span>
                </label>
              ))}
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                className="pl-10"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="pl-10"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="pl-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <Button type="submit" className="w-full font-semibold" size="lg">
            Create Account
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="text-primary font-medium hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
