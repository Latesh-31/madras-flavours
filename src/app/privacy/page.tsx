import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How we collect, use, and protect your personal information.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background text-on-surface">
      <Navbar />
      <section className="relative overflow-hidden px-4 sm:px-6 pt-28 pb-20">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs uppercase tracking-[0.3em] text-primary font-semibold mb-4">Legal</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold tracking-tight text-on-surface">Privacy Policy</h1>
          <div className="mt-10 space-y-6 text-on-surface-variant leading-relaxed">
            <p>We value your privacy. We only collect the minimal personal information required to process and ship your orders.</p>
            <p>Payments are handled securely via Razorpay. We never store your card numbers or UPI PINs.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
