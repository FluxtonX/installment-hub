import { Shield, Clock, CreditCard, Headphones } from "lucide-react";

const features = [
  {
    icon: CreditCard,
    title: "Flexible Plans",
    description: "Choose from 3, 6, or 12 month installment plans that fit your budget.",
  },
  {
    icon: Clock,
    title: "Quick Approval",
    description: "Get approved in minutes with minimal documentation required.",
  },
  {
    icon: Shield,
    title: "Secure & Trusted",
    description: "Your data is encrypted and protected with bank-level security.",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "Our team is always available to help you with any questions.",
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-16 md:py-24 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">Why Choose MobiPay?</h2>
          <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
            We make buying your next phone simple and stress-free.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="p-6 rounded-xl bg-background card-shadow hover:card-shadow-hover transition-shadow duration-300"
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
