import { Shield, Clock, CreditCard, Headphones, TrendingUp, Users, Percent, BadgeCheck } from "lucide-react";

const features = [
  {
    icon: CreditCard,
    title: "Flexible EMI Plans",
    description: "Choose from 3, 6, 9, or 12 month installment plans that fit your budget perfectly.",
  },
  {
    icon: Clock,
    title: "Quick Approval",
    description: "Get approved in minutes with minimal documentation. No long waiting periods.",
  },
  {
    icon: Shield,
    title: "Secure & Trusted",
    description: "Your data is encrypted with bank-level security. 100% safe transactions.",
  },
  {
    icon: Percent,
    title: "0% Interest Options",
    description: "Select phones available with zero interest EMI for qualified applicants.",
  },
  {
    icon: TrendingUp,
    title: "Investor Returns",
    description: "Investors earn competitive returns by funding mobile installment plans.",
  },
  {
    icon: Users,
    title: "Community Driven",
    description: "A growing community of investors and buyers making phones accessible to all.",
  },
  {
    icon: BadgeCheck,
    title: "Verified Devices",
    description: "Every phone is brand new, verified, and comes with full manufacturer warranty.",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "Our dedicated team is always available to help you with any questions.",
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-16 md:py-24 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="text-sm font-semibold text-primary uppercase tracking-wider">Features</span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2">Why Choose MobiPay?</h2>
          <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
            We make buying your next phone simple, affordable, and stress-free for everyone.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="p-6 rounded-xl bg-background card-shadow hover:card-shadow-hover transition-all duration-300 hover:-translate-y-1"
            >
              <div className="h-12 w-12 rounded-lg hero-gradient flex items-center justify-center mb-4">
                <f.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
