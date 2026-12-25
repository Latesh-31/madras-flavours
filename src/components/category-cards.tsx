"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Flame, Sprout } from "lucide-react";

export function CategoryCards() {
  const categories = [
    {
      id: "pure-spices",
      name: "Pure Ground Spices",
      slug: "pure-spices",
      description: "Turmeric, Cumin, Coriander, Red Chilli, Black Pepper, and Sweet Fennel.",
      itemCount: "6 Products",
      image: "/images/madras-flavours/turmeric-powder.jpeg",
      icon: Sprout,
      gradient: "from-amber-700/80 to-amber-950/90",
    },
    {
      id: "spice-blends",
      name: "Traditional Masala Blends",
      slug: "spice-blends",
      description: "Artisanal Royal Garam Masala & 100% Pure Heritage Special Masala.",
      itemCount: "2 Products",
      image: "/images/madras-flavours/garam-masala.jpeg",
      icon: Flame,
      gradient: "from-red-800/80 to-amber-950/90",
    },
  ];

  return (
    <section className="py-20 bg-background border-y border-outline-variant/30" id="categories">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-2">
              Heritage Collections
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-on-surface tracking-tight">
              Curated Spice Pantry
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover transition-colors group"
          >
            Browse All Spices
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="group relative rounded-3xl overflow-hidden h-80 flex flex-col justify-end p-8 border border-outline-variant/40 shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className={`absolute inset-0 bg-gradient-to-t ${cat.gradient} via-black/40 to-black/20`} />

              <div className="relative z-10 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-white/20 backdrop-blur-md text-white w-max">
                    <cat.icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                    {cat.itemCount}
                  </span>
                </div>
                <h3 className="font-heading text-2xl font-bold text-white group-hover:text-amber-200 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-sm text-white/80 line-clamp-2 font-body">
                  {cat.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
