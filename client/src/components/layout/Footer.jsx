import { Mail, Phone, MapPin, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export default function Footer() {
  const navigate = useNavigate();
  const year = new Date().getFullYear();

  const quickLinks = [
    { to: "/products", label: "All Products" },
    { to: "/categories", label: "Categories" },
    { to: "/about", label: "About Us" },
    { to: "/contact", label: "Contact" },
    { to: "/track-order", label: "Track Order" },
  ];

  const support = [
    "Shipping Policy",
    "Return & Refund Policy",
    "Privacy Policy",
    "Terms & Conditions",
  ];

  return (
    <footer className="bg-slate-100 text-slate-600 mt-20 border-t border-slate-200">
      {/* MAIN FOOTER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
        {/* BRAND */}
        <div>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 mb-4 group"
          >
            <h2 className="text-slate-900 text-lg font-bold group-hover:text-blue-600 transition">
              My Digi-Shop
            </h2>
          </button>
          <p className="text-sm text-slate-500 leading-relaxed">
            A modern e-commerce experience powered by real-time products, secure
            authentication, and a clean shopping interface.
          </p>
        </div>

        {/* QUICK LINKS */}
        <div>
          <h3 className="text-slate-900 font-bold text-sm mb-4 uppercase tracking-wider">
            Quick Links
          </h3>
          <ul className="space-y-2.5 text-sm">
            {quickLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="hover:text-blue-600 transition-colors duration-150"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* SUPPORT */}
        <div>
          <h3 className="text-slate-900 font-bold text-sm mb-4 uppercase tracking-wider">
            Support
          </h3>
          <ul className="space-y-2.5 text-sm">
            {support.map((item) => (
              <li
                key={item}
                className="hover:text-blue-600 cursor-pointer transition-colors duration-150"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* CONTACT */}
        <div>
          <h3 className="text-slate-900 font-bold text-sm mb-4 uppercase tracking-wider">
            Get in Touch
          </h3>
          <ul className="space-y-3 text-sm">
            <li>
              <a
                href="mailto:support@mydigishop.com"
                className="flex items-center gap-2.5 hover:text-blue-600 transition-colors"
              >
                <Mail size={15} className="shrink-0 text-blue-600" />
                support@mydigishop.com
              </a>
            </li>
            <li>
              <a
                href="tel:+919000000000"
                className="flex items-center gap-2.5 hover:text-blue-600 transition-colors"
              >
                <Phone size={15} className="shrink-0 text-blue-600" />
                +91 90000 00000
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin size={15} className="shrink-0 text-blue-600" />
              India
            </li>
          </ul>
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="border-t border-slate-200 py-6 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © {year}{" "}
            <button
              onClick={() => navigate("/")}
              className="text-blue-600 hover:text-blue-700 transition font-semibold"
            >
              My Digi-Shop
            </button>
            . All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
