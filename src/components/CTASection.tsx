import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Smartphone } from "lucide-react";

const CTASection = () => {
  return (
    <section className="py-16 md:py-24 bg-card">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center space-y-6 p-8 md:p-12 rounded-2xl bg-background card-shadow relative overflow-hidden">
          <div className="absolute inset-0 hero-gradient opacity-5" />
          <div className="relative z-10 space-y-6">
            <div className="mx-auto h-16 w-16 rounded-full hero-gradient flex items-center justify-center">
              <Smartphone className="h-8 w-8 text-primary-foreground" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Ready to Get Started?
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Whether you want to buy a phone on EMI or invest in mobile installments — MobiPay has you covered.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/signup">
                <Button size="lg" className="font-semibold gap-2">
                  Create Free Account <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg" className="font-semibold">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
