import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import heroPhone from "@/assets/hero-phone.png";

const HeroSection = () => {
  return (
    <section className="pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              Easy Mobile Installments
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight text-foreground">
              Get Your Dream Phone <span className="text-primary">on Easy EMI</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-md">
              Buy the latest smartphones with flexible installment plans. No credit card needed — simple, fast, and affordable.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/signup">
                <Button size="lg" className="font-semibold">
                  Apply Now
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="outline" size="lg" className="font-semibold">
                  Learn More
                </Button>
              </a>
            </div>
          </div>
          <div className="flex justify-center">
            <img
              src={heroPhone}
              alt="Smartphone on installment"
              className="w-full max-w-lg rounded-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
