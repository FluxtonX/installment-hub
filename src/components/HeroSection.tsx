import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Star } from "lucide-react";
import heroPhone from "@/assets/hero-phone.png";

const HeroSection = () => {
  return (
    <section className="pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Star className="h-3.5 w-3.5 fill-primary" />
              Trusted by 50,000+ Users
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight text-foreground">
              Get Your Dream Phone <span className="text-primary">on Easy EMI</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-md">
              Buy the latest smartphones with flexible installment plans. No credit card needed — simple, fast, and affordable.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/signup">
                <Button size="lg" className="font-semibold gap-2">
                  Apply Now <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="outline" size="lg" className="font-semibold">
                  Learn More
                </Button>
              </a>
            </div>
            {/* Trust indicators */}
            <div className="flex items-center gap-6 pt-2">
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">50K+</p>
                <p className="text-xs text-muted-foreground">Happy Users</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">PKR 200Cr+</p>
                <p className="text-xs text-muted-foreground">Phones Financed</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">4.8★</p>
                <p className="text-xs text-muted-foreground">User Rating</p>
              </div>
            </div>
          </div>
          <div className="flex justify-center relative">
            <div className="absolute -inset-4 rounded-3xl hero-gradient opacity-10 blur-2xl" />
            <img
              src={heroPhone}
              alt="Smartphone on installment"
              className="w-full max-w-lg rounded-2xl relative z-10"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
