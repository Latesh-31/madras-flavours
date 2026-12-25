import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms and conditions governing purchases and use of our organic store.",
};

const LAST_UPDATED = "November 7, 2026";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background text-on-surface">
      <Navbar />
      <section className="relative overflow-hidden px-4 sm:px-6 pt-28 pb-20">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs uppercase tracking-[0.3em] text-primary font-semibold mb-4">Legal</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold tracking-tight text-on-surface">Terms &amp; Conditions</h1>
          <p className="mt-4 text-sm text-on-surface-variant">Last updated: {LAST_UPDATED}</p>
          <div className="mt-10 space-y-10">
            <section className="space-y-3">
              <p className="text-on-surface-variant leading-relaxed">
                By accessing our website or placing an order, you agree to comply with these Terms &amp; Conditions.
                Please read them carefully before using our website or purchasing our organic products.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="font-heading text-xl font-bold text-on-surface">1. About Us</h2>
              <p className="text-on-surface-variant leading-relaxed">
                We specialize in 100% natural, heritage South Indian spice powders and royal masalas including Salem turmeric, roasted cumin, stem-sorted red chilli, Malabar black pepper, and artisanal garam masala.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="font-heading text-xl font-bold text-on-surface">2. Acceptance of Terms</h2>
              <p className="text-on-surface-variant leading-relaxed">
                By using this website, creating an account, or placing an order, you agree to be legally bound by these Terms &amp; Conditions.
              </p>
            </section>
            <section className="space-y-3">
              <h2 className="font-heading text-xl font-bold text-on-surface">3. Product Purity</h2>
              <p className="text-on-surface-variant leading-relaxed">
                All our products are 100% natural and unadulterated. Natural crystallization in raw honey is a normal physical property of purity.
              </p>
            </section>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
