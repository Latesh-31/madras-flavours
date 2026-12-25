"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, Droplet, ShieldCheck, HeartHandshake } from "lucide-react";
import { motion } from "framer-motion";

const bentoCards = [
  // Col 1 Row 1 — Premium Turmeric Powder
  {
    id: "turmeric",
    title: "Salem Golden\nTurmeric Powder",
    image: "/images/madras-flavours/turmeric-powder.jpeg",
    href: "/products/madras-flavours-premium-turmeric-powder-200g",
    bg: "bg-[#291e14]",
    textColor: "text-white",
    imgObject: "object-cover",
    col: "col-start-1 col-end-2",
    row: "row-start-1 row-end-2",
  },
  // Col 1 Row 2 — Roasted Cumin Powder
  {
    id: "cumin",
    title: "Slow-Roasted\nCumin Powder",
    image: "/images/madras-flavours/cumin-powder.jpeg",
    href: "/products/madras-flavours-premium-cumin-powder-200g",
    bg: "bg-[#291e14]",
    textColor: "text-white",
    imgObject: "object-cover",
    col: "col-start-1 col-end-2",
    row: "row-start-2 row-end-3",
  },
  // Col 2 Rows 1+2 — Royal Garam Masala
  {
    id: "garam-masala",
    title: "Heritage Royal\nGaram Masala",
    image: "/images/madras-flavours/garam-masala.jpeg",
    href: "/products/madras-flavours-garam-masala-powder-200g",
    bg: "bg-[#291e14]",
    textColor: "text-white",
    imgObject: "object-cover",
    col: "col-start-2 col-end-3",
    row: "row-start-1 row-end-3",
  },
  // Col 3 Row 1 — Malabar Black Pepper
  {
    id: "black-pepper",
    title: "Western Ghats\nBlack Pepper",
    image: "/images/madras-flavours/black-pepper-powder.jpeg",
    href: "/products/madras-flavours-black-pepper-powder-200g",
    bg: "bg-[#291e14]",
    textColor: "text-white",
    imgObject: "object-cover",
    col: "col-start-3 col-end-4",
    row: "row-start-1 row-end-2",
  },
  // Col 4 Rows 1+2 — Fiery Red Chilli
  {
    id: "red-chilli",
    title: "Sun-Ripened\nRed Chilli Powder",
    image: "/images/madras-flavours/red-chilli-powder.jpeg",
    href: "/products/madras-flavours-premium-red-chilli-powder-200g",
    bg: "bg-[#291e14]",
    textColor: "text-white",
    imgObject: "object-cover",
    col: "col-start-4 col-end-5",
    row: "row-start-1 row-end-3",
  },
  // Col 5 Row 1 — Fresh Coriander
  {
    id: "coriander",
    title: "Native Ground\nCoriander Powder",
    image: "/images/madras-flavours/coriander-powder.jpeg",
    href: "/products/madras-flavours-premium-coriander-powder-200g",
    bg: "bg-[#291e14]",
    textColor: "text-white",
    imgObject: "object-cover",
    col: "col-start-5 col-end-6",
    row: "row-start-1 row-end-2",
  },
  // Col 5 Row 2 — Sweet Fennel Powder
  {
    id: "fennel",
    title: "Fragrant Sweet\nFennel Powder",
    image: "/images/madras-flavours/fennel-powder.jpeg",
    href: "/products/madras-flavours-premium-fennel-powder-200g",
    bg: "bg-[#291e14]",
    textColor: "text-white",
    imgObject: "object-cover",
    col: "col-start-5 col-end-6",
    row: "row-start-2 row-end-3",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

export function HeroSection() {
  return (
    <section className="relative bg-background min-h-screen flex items-center pt-28 pb-16 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 w-full">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

            {/* ── LEFT COLUMN: Bento Collage of cards (7 columns wide) ── */}
            <div className="lg:col-span-7 w-full order-2 lg:order-1">
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="hidden md:grid gap-3"
                style={{
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gridTemplateRows: "repeat(4, 1fr)",
                  height: "520px",
                }}
              >
                {[
                  { card: bentoCards[0], col: "col-start-1 col-end-2", row: "row-start-1 row-end-2" }, // Wild Honey
                  { card: bentoCards[1], col: "col-start-1 col-end-2", row: "row-start-2 row-end-3" }, // Infused
                  { card: bentoCards[5], col: "col-start-1 col-end-2", row: "row-start-3 row-end-4" }, // Shilajit
                  { card: bentoCards[2], col: "col-start-2 col-end-3", row: "row-start-1 row-end-3" }, // A2 Ghee
                  { card: bentoCards[6], col: "col-start-2 col-end-3", row: "row-start-3 row-end-5" }, // Pure Origin
                  { card: bentoCards[3], col: "col-start-3 col-end-4", row: "row-start-1 row-end-2" }, // Oils
                  { card: bentoCards[4], col: "col-start-3 col-end-4", row: "row-start-2 row-end-5" }, // Saffron
                ].map(({ card, col, row }) => (
                  <motion.div
                    key={card.id}
                    variants={itemVariants}
                    whileHover={{ y: -6, scale: 1.015 }}
                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                    className={`${col} ${row} relative rounded-[24px] overflow-hidden ${card.bg} group border border-amber-950/10 shadow-md`}
                  >
                    <Link href={card.href} className="absolute inset-0 flex flex-col justify-between p-5 z-20">
                      <div className="absolute top-4 right-4 w-7 h-7 rounded-full bg-black/40 group-hover:bg-primary transition-colors flex items-center justify-center backdrop-blur-sm z-30">
                        <ArrowRight className="w-3.5 h-3.5 text-white" />
                      </div>

                      <div className="mt-auto">
                        <p className="font-heading text-sm font-bold leading-tight text-white whitespace-pre-line drop-shadow-md">
                          {card.title}
                        </p>
                      </div>
                    </Link>
                    <div className="absolute inset-0 z-0">
                      <Image
                        src={card.image}
                        alt={card.title.replace("\n", " ")}
                        fill
                        sizes="(max-width: 768px) 50vw, 20vw"
                        className={`${card.imgObject} transition-transform duration-500 group-hover:scale-105`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent z-10" />
                    </div>
                  </motion.div>
                ))}

                {/* Col 1, Row 4 — Explore Products (ExploreCard) */}
                <motion.div
                  variants={itemVariants}
                  whileHover={{ y: -6, scale: 1.015 }}
                  transition={{ type: "spring", stiffness: 350, damping: 25 }}
                  className="col-start-1 col-end-2 row-start-4 row-end-5 relative rounded-[24px] overflow-hidden bg-primary border border-amber-500/20 shadow-md group"
                >
                  <Link
                    href="/products"
                    className="absolute inset-0 flex items-center justify-center z-20"
                    id="bento-explore-all"
                  >
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 group-hover:bg-white group-hover:text-primary transition-all duration-300">
                      <span className="text-white group-hover:text-amber-700 font-bold text-[11px] uppercase tracking-wider">Explore All</span>
                      <ArrowRight className="w-3.5 h-3.5 text-white group-hover:text-amber-700 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                  <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-linear-to-br from-amber-600 to-amber-900 opacity-90" />
                  </div>
                </motion.div>
              </motion.div>

              {/* Mobile: fallback simple 2-col grid */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="md:hidden grid grid-cols-2 gap-3 mt-4"
              >
                {bentoCards.slice(0, 6).map((card) => (
                  <Link
                    key={card.id}
                    href={card.href}
                    className={`group relative rounded-[20px] overflow-hidden ${card.bg} h-40 border border-amber-950/10 shadow-md`}
                  >
                    <Image
                      src={card.image}
                      alt={card.title.replace("\n", " ")}
                      fill
                      sizes="50vw"
                      className={`${card.imgObject}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent z-10" />
                    <div className="absolute bottom-0 left-0 right-0 p-3.5 z-20">
                      <p className="font-heading text-xs font-bold text-white whitespace-pre-line leading-tight">
                        {card.title}
                      </p>
                    </div>
                  </Link>
                ))}
                <Link
                  href="/products"
                  className="col-span-2 rounded-[20px] bg-primary flex items-center justify-center gap-3 py-4 mt-1"
                  id="bento-explore-mobile"
                >
                  <Sparkles className="w-4 h-4 text-white" />
                  <span className="text-white font-semibold text-xs">Explore All Madras Flavours</span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </Link>
              </motion.div>
            </div>

            {/* ── RIGHT COLUMN: Hero lines (5 columns wide) ── */}
            <div className="lg:col-span-5 w-full flex flex-col items-start text-left order-1 lg:order-2">
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="text-xs font-extrabold text-amber-950 bg-amber-500/15 border border-amber-600/30 px-3.5 py-1.5 rounded-full w-max flex items-center gap-1.5 mb-4 uppercase tracking-widest shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                100% Natural • Tradition Packed
              </motion.span>

              <motion.h1
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="font-heading text-4xl sm:text-5xl md:text-5xl xl:text-6xl font-extrabold leading-[1.1] tracking-tight mb-6 text-on-surface"
              >
                Madras Flavours,<br />
                <span className="text-primary relative inline-block">
                  Magic in your Hands
                </span>
              </motion.h1>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
                className="text-base sm:text-lg text-on-surface-variant font-body leading-relaxed mb-8"
              >
                Authentic South Indian spice powders and royal masalas crafted from sun-dried, farm-fresh harvests. Pure Salem turmeric, roasted jeera, stem-cleaned red chilli, and aromatic black pepper with zero adulteration.
              </motion.p>

              <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                <Link
                  href="/products"
                  prefetch={true}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full gradient-primary text-white font-semibold text-sm hover:shadow-lg hover:shadow-amber-500/25 transition-all shadow-md"
                >
                  Shop Pure Spices
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/#why-choose-us"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-surface-container hover:bg-surface-container-high border border-outline-variant text-on-surface font-semibold text-sm transition-all"
                >
                  Our Tradition Promise
                </Link>
              </div>
            </div>

          </div>
      </div>
    </section>
  );
}
