import { Smartphone, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-foreground text-background py-12">
      <div className="container mx-auto px-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 font-bold text-lg">
              <Smartphone className="h-5 w-5 text-primary" />
              MobiPay
            </Link>
            <p className="text-sm text-background/60">
              Making smartphones accessible to everyone through easy installment plans and smart investments.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-background/60">
              <li><a href="#features" className="hover:text-background transition-colors">Features</a></li>
              <li><a href="#how-it-works" className="hover:text-background transition-colors">How It Works</a></li>
              <li><Link to="/login" className="hover:text-background transition-colors">Login</Link></li>
              <li><Link to="/signup" className="hover:text-background transition-colors">Sign Up</Link></li>
            </ul>
          </div>

          {/* For Users */}
          <div>
            <h4 className="font-semibold mb-4">For Users</h4>
            <ul className="space-y-2 text-sm text-background/60">
              <li><span className="hover:text-background transition-colors cursor-pointer">Buy on EMI</span></li>
              <li><span className="hover:text-background transition-colors cursor-pointer">Invest with Us</span></li>
              <li><span className="hover:text-background transition-colors cursor-pointer">EMI Calculator</span></li>
              <li><span className="hover:text-background transition-colors cursor-pointer">FAQs</span></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm text-background/60">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                support@mobipay.com
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary" />
                +91 98765 43210
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-primary mt-0.5" />
                123, Main Street, City, State, Country
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-background/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-background/50">
            © 2026 MobiPay. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-background/50">
            <span className="hover:text-background cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-background cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-background cursor-pointer transition-colors">Refund Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
