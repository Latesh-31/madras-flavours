"use client";

import Link from "next/link";
import { Mail, Phone, MapPin, ArrowRight, Droplet, ShieldCheck, Heart, Flame } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("#") || (href.startsWith("/#") && pathname === "/")) {
      const id = href.replace(/^\/?#/, "");
      const element = document.getElementById(id);
      if (element) {
        e.preventDefault();
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer
      className="relative pt-24 pb-12 px-6 sm:px-12 md:px-16 bg-[#1a130e] border-t border-amber-950 text-amber-50"
      id="footer"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-16">
        
        {/* Main Footer Links Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          
          {/* Column 1 & 2: Brand Story */}
          <div className="flex flex-col gap-4 lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white">
                <Flame className="w-4 h-4 fill-white stroke-none" />
              </div>
              <span className="font-heading font-extrabold text-sm tracking-tight text-amber-50">
                Madras <span className="text-amber-400">Flavours</span>
              </span>
            </div>
            <p className="text-xs text-amber-200/70 leading-relaxed font-body">
              Tradition Packed in Every Spoon. 100% natural pure ground spices and heritage masala powders sourced from the finest farms in Salem, Guntur, and the Western Ghats.
            </p>
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold text-amber-300 uppercase tracking-wider">
                <ShieldCheck className="w-3 h-3 text-amber-400" />
                100% Natural
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
                <Heart className="w-3 h-3 text-emerald-400" />
                No Fillers
              </span>
            </div>
          </div>

          {/* Column 3: Farm Harvests */}
          <div className="flex flex-col gap-4">
            <h3 className="font-heading text-xs font-bold tracking-widest uppercase text-amber-300">
              Spice Pantry
            </h3>
            <ul className="flex flex-col gap-2.5 text-xs text-amber-200/70 font-medium">
              <li>
                <Link href="/products/madras-flavours-premium-turmeric-powder-200g" className="hover:text-amber-400 transition-colors">
                  Premium Turmeric Powder
                </Link>
              </li>
              <li>
                <Link href="/products/madras-flavours-premium-cumin-powder-200g" className="hover:text-amber-400 transition-colors">
                  Premium Cumin Powder
                </Link>
              </li>
              <li>
                <Link href="/products/madras-flavours-premium-coriander-powder-200g" className="hover:text-amber-400 transition-colors">
                  Premium Coriander Powder
                </Link>
              </li>
              <li>
                <Link href="/products/madras-flavours-premium-red-chilli-powder-200g" className="hover:text-amber-400 transition-colors">
                  Premium Red Chilli Powder
                </Link>
              </li>
              <li>
                <Link href="/products/madras-flavours-garam-masala-powder-200g" className="hover:text-amber-400 transition-colors">
                  Heritage Garam Masala
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Our Mission */}
          <div className="flex flex-col gap-4">
            <h3 className="font-heading text-xs font-bold tracking-widest uppercase text-amber-300">
              About Us
            </h3>
            <ul className="flex flex-col gap-2.5 text-xs text-amber-200/70 font-medium">
              <li>
                <Link href="/#about" onClick={(e) => handleScrollTo(e, "/#about")} className="hover:text-amber-400 transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/#why-choose-us" onClick={(e) => handleScrollTo(e, "/#why-choose-us")} className="hover:text-amber-400 transition-colors">
                  Our Promise
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-amber-400 transition-colors">
                  Shop Now
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-amber-400 transition-colors">
                  Track Your Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5 & 6: Contact & Farm Origin */}
          <div className="flex flex-col gap-4 lg:col-span-2">
            <h3 className="font-heading text-xs font-bold tracking-widest uppercase text-amber-300">
              Contact
            </h3>
            <div className="flex flex-col gap-3.5 text-xs text-amber-200/70 leading-relaxed font-medium">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>Apiary & Farms, Western Ghats Foothills, Coimbatore, Tamil Nadu - 641 004.</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0 text-amber-400" />
                <a href="mailto:care@example.com" className="hover:text-amber-400 transition-colors">
                  care@example.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0 text-amber-400" />
                <div className="flex flex-col gap-0.5">
                  <a href="tel:+919876543210" className="hover:text-amber-400 transition-colors">(+91) 98765 43210 / (+91) 99442 15100</a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Sub-Footer Legal & Policy Links */}
        <div className="border-t border-amber-900/60 pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="max-w-md text-center md:text-left">
            <p className="text-[10px] text-amber-300/60 font-medium leading-relaxed">
              All products are 100% Unpasteurized & Single-Origin Harvests.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-6 text-[10px] font-bold tracking-wider text-amber-300/60">
            <Link href="/terms" className="hover:text-amber-400 transition-colors">
              TERMS & CONDITIONS
            </Link>
            <Link href="/privacy" className="hover:text-amber-400 transition-colors">
              PRIVACY POLICY
            </Link>
            <Link href="/refund" className="hover:text-amber-400 transition-colors">
              REFUND POLICY
            </Link>
            <Link href="/returns" className="hover:text-amber-400 transition-colors">
              SHIPPING & RETURNS
            </Link>
          </div>
        </div>

        {/* Centered Copyright Line */}
        <div className="text-center text-[10px] text-amber-400/50 tracking-wider font-semibold border-t border-amber-900/40 pt-8">
          © 2026. ALL RIGHTS RESERVED.
        </div>
      </div>
    </footer>
  );
}


