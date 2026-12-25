"use client";

import { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setSubmitted(true);
    setSubmitting(false);
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <main>
      <Navbar />
      <div className="pt-28 pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="font-heading text-4xl md:text-5xl font-bold text-on-surface tracking-tight">
              Contact Us
            </h1>
            <p className="text-on-surface-variant mt-3 max-w-lg mx-auto leading-relaxed">
              We'd love to hear from you! Reach out to our team for any inquiries, feedback, or support.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20 items-start">
            {/* Contact Information */}
            <div className="space-y-10">
              <div className="space-y-6">
                <h2 className="font-heading text-2xl font-bold text-on-surface tracking-tight">
                  Get in Touch
                </h2>
                <p className="text-on-surface-variant leading-relaxed">
                  Our team is available to assist you with orders, product information, or any questions about our sustainable farming practices.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <MapPin className="w-6 h-6 shrink-0 text-primary mt-1" />
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-on-surface">Apiary & Farm Office</h3>
                    <p className="text-on-surface-variant leading-relaxed">
                      Farm Office, Western Ghats Foothills, Coimbatore, Tamil Nadu - 641 004, India.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Phone className="w-6 h-6 shrink-0 text-primary mt-1" />
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-on-surface">Phone Support</h3>
                    <p className="text-on-surface-variant">
                      <a href="tel:+919876543210" className="hover:underline">(+91) 98765 43210</a><br/>
                      <a href="tel:+919944215100" className="hover:underline">(+91) 99442 15100</a>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Mail className="w-6 h-6 shrink-0 text-primary mt-1" />
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-on-surface">Email Us</h3>
                    <p className="text-on-surface-variant">
                      <a href="mailto:contact@organicstore.in" className="hover:underline">contact@organicstore.in</a>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="bg-surface-container-low p-8 rounded-3xl border border-outline-variant shadow-md">
              <h2 className="font-heading text-2xl font-bold text-on-surface tracking-tight mb-6">
                Send Us a Message
              </h2>
              {submitted ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <CheckCircle2 className="w-16 h-16 text-emerald-500 mb-4" />
                  <h3 className="font-heading text-xl font-bold text-on-surface mb-2">Message Sent!</h3>
                  <p className="text-on-surface-variant mb-4">Thanks for reaching out. We'll get back to you shortly.</p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full gradient-primary text-white font-semibold text-sm hover:shadow-lg hover:shadow-primary/20 transition-all"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-on-surface-variant mb-2">Your Name</label>
                    <input
                      type="text"
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-background border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-on-surface text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-on-surface-variant mb-2">Your Email</label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-background border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-on-surface text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-on-surface-variant mb-2">Your Message</label>
                    <textarea
                      id="message"
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      className="w-full px-4 py-3 rounded-xl bg-background border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-on-surface text-sm resize-y"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full gradient-primary text-white font-semibold text-sm hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? "Sending..." : "Send Message"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
