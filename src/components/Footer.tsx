import { Smartphone } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-card border-t py-10">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg text-foreground">
            <Smartphone className="h-5 w-5 text-primary" />
            MobiPay
          </Link>
          <p className="text-sm text-muted-foreground">
            © 2026 MobiPay. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
