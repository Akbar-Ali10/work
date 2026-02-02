import { Link } from 'react-router-dom';
import { Sun, Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg solar-gradient flex items-center justify-center">
                <Sun className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">
                Solar<span className="text-primary">IQ</span>
              </span>
            </Link>
            <p className="text-secondary-foreground/70 text-sm leading-relaxed">
              SolarIQ — Smart Solar & Electrical Store. Your trusted partner for premium solar panels, inverters, batteries, and electrical accessories.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 rounded-lg bg-secondary-foreground/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-secondary-foreground/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-secondary-foreground/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-secondary-foreground/10 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/shop" className="text-secondary-foreground/70 hover:text-primary transition-colors text-sm">
                  Shop All Products
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Solar Panels" className="text-secondary-foreground/70 hover:text-primary transition-colors text-sm">
                  Solar Panels
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Inverters" className="text-secondary-foreground/70 hover:text-primary transition-colors text-sm">
                  Inverters
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Batteries" className="text-secondary-foreground/70 hover:text-primary transition-colors text-sm">
                  Batteries
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-secondary-foreground/70 hover:text-primary transition-colors text-sm">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold mb-4">Contact Info</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-secondary-foreground/70 text-sm">
                <Phone className="w-4 h-4 text-primary" />
                +92 300 1234567
              </li>
              <li className="flex items-center gap-3 text-secondary-foreground/70 text-sm">
                <Mail className="w-4 h-4 text-primary" />
                info@solariq.pk
              </li>
              <li className="flex items-start gap-3 text-secondary-foreground/70 text-sm">
                <MapPin className="w-4 h-4 text-primary mt-0.5" />
                <span>123 Solar Street, Lahore, Pakistan</span>
              </li>
            </ul>
          </div>

          {/* Admin Access */}
          <div>
            <h4 className="font-semibold mb-4">Account</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/track-order" className="text-secondary-foreground/70 hover:text-primary transition-colors text-sm">
                  Track My Order
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-secondary-foreground/70 hover:text-primary transition-colors text-sm">
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link to="/auth/login" className="text-secondary-foreground/70 hover:text-primary transition-colors text-sm">
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-secondary-foreground/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-secondary-foreground/60 text-sm">
              © {new Date().getFullYear()} SolarIQ. All rights reserved.
            </p>
            <p className="text-secondary-foreground/60 text-sm">
              Built with ☀️ for a sustainable future
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
