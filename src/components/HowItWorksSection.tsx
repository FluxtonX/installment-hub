import { ClipboardList, CheckCircle, Smartphone } from "lucide-react";

const steps = [
  {
    icon: ClipboardList,
    step: "01",
    title: "Sign Up & Apply",
    description: "Create your account and submit a quick application with basic details.",
  },
  {
    icon: CheckCircle,
    step: "02",
    title: "Get Approved",
    description: "Our team reviews your application and approves within minutes.",
  },
  {
    icon: Smartphone,
    step: "03",
    title: "Pick Your Phone",
    description: "Choose your favorite smartphone and start paying in easy monthly installments.",
  },
];

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">How It Works</h2>
          <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
            Getting started is easy — just three simple steps.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((s) => (
            <div key={s.step} className="text-center space-y-4">
              <div className="mx-auto h-16 w-16 rounded-full hero-gradient flex items-center justify-center">
                <s.icon className="h-8 w-8 text-primary-foreground" />
              </div>
              <span className="text-sm font-bold text-primary">Step {s.step}</span>
              <h3 className="text-xl font-semibold text-foreground">{s.title}</h3>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto">{s.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
