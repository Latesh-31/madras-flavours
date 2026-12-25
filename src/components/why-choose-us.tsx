"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, Heart, Sparkles, CheckCircle2, Award, Droplet } from "lucide-react";

export function WhyChooseUs() {
  const metrics = [
    { value: "100%", label: "Pure Spices" },
    { value: "0%", label: "Artificial Dyes" },
    { value: "10,000+", label: "Happy Kitchens" },
    { value: "Direct", label: "Farm Sourced" },
  ];

  const cards = [
    {
      title: "100% Pure & Natural",
      subtitle: "Zero artificial colors, zero chemical preservatives, and zero synthetic fillers. High natural curcumin and piperine content.",
      icon: Sparkles,
      badge: "Tradition Packed"
    },
    {
      title: "Purity & Quality Inspected",
      subtitle: "Each batch is checked for moisture levels and purity to ensure authentic South Indian culinary excellence.",
      icon: ShieldCheck,
      badge: "Lab Certified"
    },
    {
      title: "Slow Stone-Ground Milling",
      subtitle: "Milled at controlled low temperatures to protect essential culinary aromatic oils from burning or evaporating.",
      icon: CheckCircle2,
      badge: "Aroma Locked"
    },
    {
      title: "Generational Farm Sourcing",
      subtitle: "Direct partnership with generational farmers across Salem, Erode, Guntur, and Western Ghats ensures supreme freshness.",
      icon: Award,
      badge: "Ethical Sourcing"
    }
  ];

  return (
    <section className="relative py-24 px-4 sm:px-6 overflow-hidden border-t border-outline-variant bg-surface-container-low/40" id="why-choose-us">
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-12 xl:gap-16 items-start">
          {/* Left Column: Content Refinement & Metrics */}
          <div className="lg:col-span-6 space-y-10 animate-slide-up">
            <div className="space-y-6">
              <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-2">
                Our Promise
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-on-surface leading-[1.15]">
                Real Heritage, <br />
                <span className="text-primary">Uncompromised</span> Flavour
              </h2>
              <p className="text-base sm:text-lg text-on-surface-variant font-body leading-relaxed max-w-2xl">
                Supermarket spices are frequently blended with cheap fillers and colored with synthetic dyes. At <strong className="text-on-surface">Madras Flavours</strong>, we honor the authentic culinary soul of South India by delivering 100% pure, stone-ground, single-origin spices and heritage masalas.
              </p>
            </div>

            {/* Trust Metrics Section */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-8 gap-x-0 pt-8 border-t border-outline-variant/35">
              {metrics.map((metric, i) => {
                const paddingClass =
                  i === 0 ? "pr-4 pl-0 sm:pr-6" :
                    i === 1 ? "pl-4 pr-0 sm:px-6" :
                      i === 2 ? "pr-4 pl-0 sm:px-6" :
                        "pl-4 pr-0 sm:pl-6 sm:pr-0";

                const borderClass =
                  i === 0 ? "border-r border-outline-variant/30" :
                    i === 1 ? "border-r-0 sm:border-r border-outline-variant/30" :
                      i === 2 ? "border-r border-outline-variant/30" :
                        "border-r-0";

                return (
                  <div key={i} className={`flex flex-col gap-1 ${paddingClass} ${borderClass}`}>
                    <span className="font-heading text-2xl sm:text-3xl font-extrabold text-primary tracking-tight whitespace-nowrap">
                      {metric.value}
                    </span>
                    <span className="text-xs text-on-surface-variant font-semibold uppercase tracking-wider">
                      {metric.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Cards */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6 w-full mx-auto lg:pt-0">
            {cards.map((card, index) => {
              const Icon = card.icon;
              return (
                <div
                  key={index}
                  className="p-8 rounded-[24px] bg-surface-container-lowest backdrop-blur-md border border-outline-variant hover:border-primary/40 hover:-translate-y-1.5 hover:shadow-ambient-lg transition-all duration-300 flex flex-col justify-between group h-full"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300 shadow-sm text-primary">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary mb-1 block">
                      {card.badge}
                    </span>
                    <h3 className="font-heading text-lg font-bold text-on-surface mb-2 tracking-tight group-hover:text-primary transition-colors duration-300">
                      {card.title}
                    </h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      {card.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA Banner */}
        <div className="relative mt-20 max-w-5xl mx-auto rounded-3xl overflow-hidden shadow-2xl bg-linear-to-r from-amber-950 via-amber-900 to-amber-950 text-white py-16 px-8 sm:px-16 text-center border border-amber-800/40">
          <div className="relative z-10 space-y-6">
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-heading text-white">
              Experience the Taste of Untouched Nature
            </h3>
            <p className="text-base sm:text-lg text-amber-100 font-medium max-w-2xl mx-auto leading-relaxed">
              Every bottle is traceable back to its native forest apiary or organic family farm. Fast, temperature-protected delivery to your doorstep.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/products"
                className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-amber-950 text-sm sm:text-base font-bold hover:bg-amber-100 transition-all duration-300 shadow-md"
              >
                Explore All Products
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
