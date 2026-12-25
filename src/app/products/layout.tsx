import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Catalog",
  description:
    "Browse our 100% pure organic collection — raw honey, cold-pressed oils, Vedic A2 ghee, and native spices.",
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
