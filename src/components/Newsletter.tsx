import { useState, useRef } from "react";
import { Send, Mountain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import newsletterBg from "@/assets/newsletter-mountain-mist.jpg";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const lastSubmitRef = useRef(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Honeypot check
    if (honeypotRef.current?.value) return;

    // Rate limit: 10s between submissions
    const now = Date.now();
    if (now - lastSubmitRef.current < 10000) {
      toast.error("Please wait a moment before trying again.");
      return;
    }

    if (!email.trim() || !EMAIL_REGEX.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    lastSubmitRef.current = now;

    try {
      const list = JSON.parse(localStorage.getItem("hs_newsletter_subscribers") || "[]");
      list.unshift({ email: email.trim().toLowerCase(), created_at: new Date().toISOString() });
      localStorage.setItem("hs_newsletter_subscribers", JSON.stringify(list));
    } catch {}

    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email: email.trim().toLowerCase() });

    setLoading(false);

    if (error) {
      if (error.code === "23505") {
        toast.info("You're already on the list! We'll keep the adventures coming.");
      } else {
        toast.error("Something went wrong. Please try again.");
      }
      return;
    }

    setSubmitted(true);
    setEmail("");
    toast.success("Welcome to the team! Check your inbox for your first Himalayan guide.");
  };

  return (
    <section id="newsletter" className="relative py-20 md:py-28 overflow-hidden">
      {/* Background image */}
      <img
        src={newsletterBg}
        alt=""
        loading="lazy"
        width={1920}
        height={800}
        className="absolute inset-0 w-full h-full object-cover"
      />
      {/* Overlay */}
      <div className="absolute inset-0 bg-foreground/80 backdrop-blur-sm" />

      <div className="container mx-auto px-6 lg:px-8 relative z-10">
        <div className="max-w-2xl mx-auto text-center">
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/15 border border-accent/25 mb-6">
            <Mountain className="h-7 w-7 text-accent" />
          </div>

          {/* Heading */}
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4 leading-tight">
            Get the Insider's Guide to the Himalayas.
          </h2>
          <p className="font-body text-primary-foreground/70 text-base md:text-lg mb-10 max-w-lg mx-auto leading-relaxed">
            Join 5,000+ adventurers. Receive monthly trekking tips, secret trails, and exclusive early-bird discounts.
          </p>

          {/* Glassmorphism card */}
          <div className="bg-primary-foreground/5 backdrop-blur-xl border border-primary-foreground/10 rounded-2xl p-6 md:p-8 shadow-lg">
            {submitted ? (
              <div className="py-4">
                <p className="font-display text-xl font-semibold text-accent mb-2">
                  You're on the list! 🏔️
                </p>
                <p className="font-body text-sm text-primary-foreground/60">
                  Your first Himalayan guide is on its way.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <Input
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 h-12 md:h-14 bg-primary-foreground/10 border-primary-foreground/15 text-primary-foreground placeholder:text-primary-foreground/40 font-body text-base rounded-xl focus:border-accent focus:ring-accent"
                    required
                  />
                  {/* Honeypot - hidden from real users */}
                  <input
                    ref={honeypotRef}
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    className="absolute opacity-0 pointer-events-none h-0 w-0"
                    aria-hidden="true"
                  />
                  <Button
                    type="submit"
                    disabled={loading}
                    className="h-12 md:h-14 px-8 bg-accent text-accent-foreground hover:bg-accent/90 font-body font-semibold text-base rounded-xl gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {loading ? (
                      "Joining..."
                    ) : (
                      <>
                        Start My Journey
                        <Send className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
                <p className="font-body text-xs text-primary-foreground/40">
                  No spam. Only pure adventure. Unsubscribe anytime.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
