import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Rahul Sharma",
    role: "Installment Buyer",
    text: "Got my iPhone 15 on easy EMI. The process was so smooth — approved in 5 minutes! Highly recommend MobiPay.",
    rating: 5,
    avatar: "RS",
  },
  {
    name: "Priya Patel",
    role: "Investor",
    text: "I've been investing through MobiPay for 6 months now. Great returns and the platform is very transparent.",
    rating: 5,
    avatar: "PP",
  },
  {
    name: "Amit Kumar",
    role: "Installment Buyer",
    text: "No hidden charges, no surprises. I paid my EMI for 6 months and the experience was excellent throughout.",
    rating: 4,
    avatar: "AK",
  },
  {
    name: "Sneha Reddy",
    role: "Investor",
    text: "The investment dashboard is amazing. I can track every installment and my returns in real-time.",
    rating: 5,
    avatar: "SR",
  },
];

const TestimonialsSection = () => {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="text-sm font-semibold text-primary uppercase tracking-wider">Testimonials</span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2">What Our Users Say</h2>
          <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
            Real stories from real people who trust MobiPay.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="p-6 rounded-xl bg-card card-shadow hover:card-shadow-hover transition-all duration-300"
            >
              <div className="flex gap-1 mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${i < t.rating ? "fill-accent text-accent" : "text-border"}`}
                  />
                ))}
              </div>
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full hero-gradient flex items-center justify-center text-primary-foreground text-sm font-bold">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
