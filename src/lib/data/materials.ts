export interface Material {
  id: string;
  name: string;
  shortName: string;
  properties: string[];
  priceMultiplier: number;
  density: number;
  costPerGram: number;
}

export const materials: Material[] = [
  {
    id: "standard-pouch",
    name: "Single Foil Pouch (200g)",
    shortName: "200g Pouch",
    properties: ["Multi-layer Aroma Barrier", "Zip-lock Freshness", "UV & Moisture Protected"],
    priceMultiplier: 1.0,
    density: 1.0,
    costPerGram: 1.0,
  },
  {
    id: "twin-pack",
    name: "Twin Savings Pack (2 x 200g)",
    shortName: "Pack of 2 (400g)",
    properties: ["Best Kitchen Value", "Fresh Stock Guarantee", "Sealed Air-Tight"],
    priceMultiplier: 1.9,
    density: 1.0,
    costPerGram: 0.95,
  },
  {
    id: "family-pack",
    name: "Family Culinary Pack (500g)",
    shortName: "500g Pack",
    properties: ["Culinary Heavy Use", "Resealable Standup Pouch", "Extra Value"],
    priceMultiplier: 2.3,
    density: 1.0,
    costPerGram: 0.92,
  },
];

export const finishes = [
  { id: "natural", name: "100% Pure Natural", description: "Zero artificial coloring, no preservatives, no fillers" },
  { id: "stone-ground", name: "Slow Stone Milled", description: "Cold-ground at gentle speeds to retain essential aromatic oils" },
  { id: "sun-dried", name: "Traditional Sun-Dried", description: "Naturally sun-cured spices from heritage South Indian farms" },
  { id: "hand-sorted", name: "Grade-A Hand Sorted", description: "Cleaned and sorted to eliminate dust, stems and foreign matter" },
];
