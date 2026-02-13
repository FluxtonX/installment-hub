import { Smartphone, Users, TrendingUp, MapPin } from "lucide-react";

const stats = [
  { icon: Users, value: "50,000+", label: "Active Users" },
  { icon: Smartphone, value: "1,00,000+", label: "Phones Financed" },
  { icon: TrendingUp, value: "PKR 200 Cr+", label: "Total Investments" },
  { icon: MapPin, value: "500+", label: "Cities Covered" },
];

const StatsSection = () => {
  return (
    <section className="py-12 md:py-16 hero-gradient">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <s.icon className="h-8 w-8 text-primary-foreground/80 mx-auto mb-2" />
              <p className="text-3xl md:text-4xl font-extrabold text-primary-foreground">{s.value}</p>
              <p className="text-sm text-primary-foreground/70 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
