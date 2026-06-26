import { motion } from "framer-motion";
import { Mail, MapPin, Phone, Facebook, Youtube, Instagram } from "lucide-react";

const footerLinks = {
  services: [
    { label: "Custom Software", href: "/#services" },
    { label: "Project Development", href: "/#services" },
    { label: "Research Support", href: "/#services" },
    { label: "Client Dashboard", href: "/#dashboard" },
  ],
  company: [
    { label: "About Us", href: "/" },
    { label: "How It Works", href: "/#process" },
    { label: "Why Buildstax", href: "/#why-us" },
    { label: "Contact", href: "/#contact" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms-and-conditions" },
    { label: "Cookie Policy", href: "/cookie-policy" },
  ],
};

export const Footer = () => {
  return (
    <footer className="bg-[#0B1121] text-white">
      <div className="container mx-auto px-4">
        {/* Main Footer */}
        <div className="py-16 grid md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 flex items-center justify-center relative bg-white rounded-lg p-1">
                <img
                  src="/logo/logo-new.webp"
                  alt="Buildstax Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-bold text-xl">Buildstax</span>
            </div>
            <p className="text-slate-400 mb-6 max-w-sm">
              Custom software development and research services with complete transparency.
              Track every milestone through our client dashboard.
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-primary-foreground/70">
                <Mail className="w-4 h-4 text-accent" />
                <span className="text-sm">buildstax.company@gmail.com</span>
              </div>
              <div className="flex items-center gap-3 text-primary-foreground/70">
                <Phone className="w-4 h-4 text-accent" />
                <span className="text-sm">9000585936</span>
              </div>
              <div className="flex items-center gap-3 text-primary-foreground/70">
                <MapPin className="w-4 h-4 text-accent min-w-4" />
                <span className="text-sm">35-51-26, abhyanjaneya nagar, teachers colony, Tanuku-534211, Andhra pradesh, India</span>
              </div>
              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-primary-foreground/10">
                <a
                  href="https://www.facebook.com/share/1AdwJ3ZzTT/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-foreground/70 hover:text-white transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-5 h-5" />
                </a>
                <a
                  href="https://youtube.com/@buildstaxofficial?si=zxYscNl8HkDw8DCj"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-foreground/70 hover:text-white transition-colors"
                  aria-label="YouTube"
                >
                  <Youtube className="w-5 h-5" />
                </a>
                <a
                  href="https://www.instagram.com/buildstax"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-foreground/70 hover:text-white transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              </div>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Services</h4>
            <ul className="space-y-3">
              {footerLinks.services.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-indigo-100 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-indigo-100 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Legal</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-indigo-100 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-primary-foreground/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-primary-foreground/60">
            © {new Date().getFullYear()} Buildstax. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-primary-foreground/40">
              Built with transparency in mind
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
