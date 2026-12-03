
import { Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
} from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          <div>
            <Link to="/" className="inline-block">
              <h2 className="text-3xl font-bold tracking-tight">
                Rent<span className="text-emerald-400">Bazar</span>
              </h2>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-slate-400">
              Your trusted platform for renting everyday essentials.
              Discover quality products, connect with owners and enjoy
              a simple and convenient rental experience.
            </p>
          </div>

          <div>
            <h3 className="mb-5 text-base font-semibold text-white">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm text-slate-400">
              <li>
                <Link
                  to="/"
                  className="transition-colors hover:text-emerald-400"
                >
                  Home
                </Link>
              </li>

              <li>
                <Link
                  to="/rentals"
                  className="transition-colors hover:text-emerald-400"
                >
                  Explore Rentals
                </Link>
              </li>

              <li>
                <Link
                  to="/about"
                  className="transition-colors hover:text-emerald-400"
                >
                  About Us
                </Link>
              </li>

              <li>
                <Link
                  to="/contact"
                  className="transition-colors hover:text-emerald-400"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-5 text-base font-semibold text-white">
              Popular Categories
            </h3>

            <ul className="space-y-3 text-sm text-slate-400">
              <li>Cars & Bikes</li>
              <li>Electronics</li>
              <li>Gaming Accessories</li>
              <li>Furniture</li>
              <li>Tools & Equipment</li>
            </ul>
          </div>

          <div>
            <h3 className="mb-5 text-base font-semibold text-white">
              Get in Touch
            </h3>

            <div className="space-y-5 text-sm text-slate-400">
              <div className="flex items-start gap-3">
                <MapPin
                  size={19}
                  className="mt-0.5 shrink-0 text-emerald-400"
                />
                <span>Indore, Madhya Pradesh, India</span>
              </div>

              <a
                href="tel:+919098987675"
                className="flex items-center gap-3 transition-colors hover:text-emerald-400"
              >
                <Phone
                  size={18}
                  className="shrink-0 text-emerald-400"
                />
                +91 90989 87675
              </a>

              <a
                href="mailto:devrajsinghsisodiya72@gmail.com"
                className="flex items-start gap-3 break-all transition-colors hover:text-emerald-400"
              >
                <Mail
                  size={18}
                  className="mt-0.5 shrink-0 text-emerald-400"
                />
                devrajsinghsisodiya72@gmail.com
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-7">
          <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
            <p className="text-sm text-slate-500">
              © {currentYear} RentBazar. All rights reserved.
            </p>

            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-emerald-400"
            >
              Explore RentBazar
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
