import { Flame, Sparkles, Sprout } from "lucide-react";
import { type LucideIcon } from "lucide-react";

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: LucideIcon;
  productCount: number;
}

export const categories: Category[] = [
  { id: "pure-spices", name: "Pure Ground Spices", slug: "pure-spices", icon: Sprout, productCount: 6 },
  { id: "spice-blends", name: "Traditional Masala Blends", slug: "spice-blends", icon: Flame, productCount: 2 },
  { id: "all", name: "All Madras Flavours", slug: "all", icon: Sparkles, productCount: 8 },
];
