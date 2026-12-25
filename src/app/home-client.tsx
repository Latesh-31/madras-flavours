"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  ArrowRight, 
  Droplet, 
  ShieldCheck, 
  Sparkles, 
  Star, 
  Heart, 
  ChevronRight, 
  Award, 
  Sun,
  Flame,
  CheckCircle2, 
  Sprout,
  Leaf
} from "lucide-react";
import { motion, useInView } from "framer-motion";
import { Navbar } from "@/components/navbar";
import { HeroSection } from "@/components/hero-section";
import { Footer } from "@/components/footer";
import { CategoryCards } from "@/components/category-cards";
import { WhyChooseUs } from "@/components/why-choose-us";
import { ProductCard } from "@/components/product-card";
import { useProductsStore } from "@/lib/store/products-store";

// Statistics Auto Countup helper
function AnimatedNumber({ value, duration = 1.5 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const end = value;
      const totalMiliseconds = duration * 1000;
      const incrementTime = Math.max(Math.floor(totalMiliseconds / end), 15);
      
      const timer = setInterval(() => {
        start += Math.ceil(end / (totalMiliseconds / incrementTime));
        if (start >= end) {
          clearInterval(timer);
          setCount(end);
        } else {
          setCount(start);
        }
      }, incrementTime);

      return () => clearInterval(timer);
    }
  }, [isInView, value, duration]);

  return <span ref={ref}>{count}</span>;
}

const reviews = [
  {
    quote: "The Madras Flavours Premium Turmeric has such a vibrant natural golden hue and genuine earthy aroma. You can tell immediately there are no added dyes.",
    name: "Dr. Ananya Sharma",
    role: "Nutritionist & Ayurvedic Practitioner",
    location: "Bengaluru",
    stars: 5,
  },
  {
    quote: "The Heritage Garam Masala gave my Chettinad curry that authentic royal aroma and depth my grandmother used to create. Outstanding balance of spices!",
    name: "Rajeshwar Iyer",
    role: "Culinary Enthusiast",
    location: "Chennai",
    stars: 5,
  },
  {
    quote: "We switched to Madras Flavours Black Pepper and Roasted Cumin powder 6 months ago. The freshness and punch in our daily cooking have been transformative.",
    name: "Meera Sen",
    role: "Home Chef & Food Blogger",
    location: "Mumbai",
    stars: 5,
  },
  {
    quote: "The stem-sorted Red Chilli Powder gives the most gorgeous natural crimson color and clean heat to our kara kuzhambu without upsetting the stomach.",
    name: "Vikram Malhotra",
    role: "Restaurateur",
    location: "New Delhi",
    stars: 5,
  },
  {
    quote: "The Fennel Powder has such sweet fragrance and fine texture. It's an indispensable secret in our Sunday mutton biryani and evening herbal tea.",
    name: "Kavitha Sundaram",
    role: "Mother & Educator",
    location: "Coimbatore",
    stars: 5,
  },
];

export default function HomeClient() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { products, fetchProducts } = useProductsStore();

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const featured = products.filter((p) => p.featured);
  const displayedProducts = (featured.length > 0 ? featured : products).slice(0, 8);

  // Indefinite carousel scroller loop
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    let animationId: number;
    let scrollAmount = 0;

    const step = () => {
      scrollAmount += 0.35;
      if (container) {
        container.scrollLeft = scrollAmount;
        if (container.scrollLeft >= container.scrollWidth - container.clientWidth - 1) {
          scrollAmount = 0;
          container.scrollLeft = 0;
        }
      }
      animationId = requestAnimationFrame(step);
    };

    animationId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <main className="min-h-screen bg-background text-on-surface">
      <Navbar />
      <HeroSection />

      {/* ── SECTION 1: CATEGORY EXPLORER ── */}
      <section className="py-16 px-4 sm:px-6 bg-surface-container-low/30 border-b border-outline-variant/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-2">
              Browse by Category
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-on-surface">
              Pure Artisanal Farm Harvests
            </h2>
          </div>
          <CategoryCards />
        </div>
      </section>

      {/* ── SECTION 2: FEATURED PRODUCTS ── */}
      <section className="py-24 px-4 sm:px-6 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
            <div>
              <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-2">
                Handpicked Favorites
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-on-surface">
                Our Signature Harvests
              </h2>
              <p className="mt-2 text-base text-on-surface-variant max-w-xl">
                Directly ground from farm-fresh harvests with zero chemical processing or artificial additives.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-amber-700 transition-colors"
            >
              View Full Catalog <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {displayedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 3: THE PRAKRITI PROMISE ── */}
      <WhyChooseUs />

      {/* ── SECTION 4: ABOUT OUR ETHICAL HARVESTING ── */}
      <section className="py-24 px-4 sm:px-6 bg-background" id="about">
        <div className="max-w-7xl mx-auto relative overflow-hidden rounded-3xl p-8 md:py-20 md:px-16 border border-amber-950/20 shadow-xl bg-linear-to-br from-[#291e14] via-[#1f170f] to-[#140e0a] text-white">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left Visual */}
            <div className="relative aspect-video lg:aspect-4/3 rounded-3xl overflow-hidden border border-white/10 shadow-lg">
              <Image
                src="https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=1200"
                alt="Wild Forest Beekeeping and Honey Harvesting"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
            </div>

            {/* Right Editorial */}
            <div className="flex flex-col gap-6">
              <div>
                <span className="text-xs font-bold text-amber-300 bg-amber-500/20 border border-amber-500/30 px-3 py-1 rounded-full w-max block mb-3 uppercase tracking-widest">
                  Our Native Roots
                </span>
                <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  Sustainably Sourced.<br />
                  Rooted in Ancient Wisdom.
                </h2>
                <p className="mt-4 text-amber-100/90 leading-relaxed font-body text-sm sm:text-base">
                  At Madras Flavours, we believe that culinary tradition in its purest, unadulterated form is the heart of every happy home. We collaborate directly with sustainable generational spice farmers across Salem, Erode, Guntur, and the Western Ghats, bringing you stone-ground spice powders that pack authenticity into every meal.
                </p>
                <p className="mt-3 text-amber-200/80 leading-relaxed font-body text-xs sm:text-sm">
                  We never compromise on quality: zero artificial food colors, zero synthetic chemical preservatives, and zero cheap flour fillers. Every pack delivers pure Tradition Packed freshness.
                </p>
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10">
                {[
                  { end: 100, label: "Pure & Raw", suffix: "%" },
                  { end: 45, label: "Native Apiaries", suffix: "+" },
                  { end: 99, label: "Satisfaction", suffix: "%" },
                  { end: 0, label: "Added Sugars", suffix: "%" },
                ].map((stat) => (
                  <div key={stat.label} className="flex flex-col">
                    <span className="text-2xl font-black text-amber-400 font-heading">
                      <AnimatedNumber value={stat.end} />
                      {stat.suffix}
                    </span>
                    <span className="text-xs font-medium text-amber-200/70 mt-0.5">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 5: CUSTOMER TESTIMONIALS ── */}
      <section className="py-24 px-4 sm:px-6 bg-surface-container-low/40">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-2">
              Community Love
            </span>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-on-surface">
              Loved by Health-Conscious Families
            </h2>
            <p className="mt-2 text-sm text-on-surface-variant max-w-md mx-auto">
              Real feedback from customers who choose purity and authentic taste.
            </p>
          </div>

          {/* Autoscrolling flex container */}
          <div 
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto pb-4 scrollbar-none snap-x snap-mandatory px-2"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {[...reviews, ...reviews].map((t, i) => (
              <div
                key={i}
                className="min-w-72 sm:min-w-88 max-w-88 shrink-0 bg-surface-container-lowest rounded-3xl p-7 border border-outline-variant flex flex-col gap-4 shadow-sm snap-align-start"
              >
                {/* Stars */}
                <div className="flex gap-1">
                  {Array.from({ length: t.stars }).map((_, s) => (
                    <Star key={s} className="w-4 h-4 text-amber-400 fill-amber-400 stroke-none" />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-xs sm:text-sm text-on-surface leading-relaxed flex-1 italic">
                  &ldquo;{t.quote}&rdquo;
                </p>

                {/* Customer */}
                <div className="border-t border-outline-variant/60 pt-4 mt-2">
                  <p className="text-xs font-bold text-on-surface">{t.name}</p>
                  <p className="text-[10px] text-on-surface-variant font-medium">{t.role} · {t.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
