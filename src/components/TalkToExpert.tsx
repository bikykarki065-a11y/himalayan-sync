import { useState } from "react";
import { Phone, MessageCircle, Mail, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";

const WHATSAPP = "9779808775138";
const PHONE = "+9779808775138";

const TalkToExpert = () => {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) {
      toast.error("Please add your name and email so we can reply.");
      return;
    }
    const createdAt = new Date().toISOString();
    const payload = {
      id: `cb-${Date.now()}`,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: PHONE,
      message: form.message.trim(),
      status: "Pending Callback",
      created_at: createdAt,
    };

    try {
      const list = JSON.parse(localStorage.getItem("hs_callback_requests") || "[]");
      list.unshift(payload);
      localStorage.setItem("hs_callback_requests", JSON.stringify(list));
      localStorage.setItem("expert_inquiries", JSON.stringify(list));
    } catch {}

    try {
      await (supabase.from as any)("callback_requests").insert([{
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        message: form.message.trim(),
        status: "Pending Callback",
        created_at: createdAt,
      }]);
    } catch {}

    setSent(true);
    toast.success("Thanks! An expert will reach out within 2 hours.");
  };

  return (
    <section className="py-20 lg:py-28 bg-secondary/30 overflow-hidden">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16 items-stretch">
          {/* Left: Pitch + direct channels */}
          <div className="flex flex-col justify-center">
            <p className="font-body text-sm uppercase tracking-[0.3em] text-accent font-medium mb-4">
              Trip Designers
            </p>
            <h2 className="font-display text-[clamp(1.75rem,6vw,3rem)] md:text-4xl lg:text-5xl font-bold text-foreground mb-5 leading-tight text-balance">
              Talk to a real
              <br />
              <span className="italic font-medium text-accent">Himalayan expert.</span>
            </h2>
            <p className="font-body text-muted-foreground text-lg leading-relaxed mb-8">
              Skip the contact form. Speak directly with a Kathmandu-based trip designer who has walked these trails —
              they'll tailor an itinerary, dates and budget that actually fits.
            </p>

            <div className="space-y-3">
              <a
                href={`https://wa.me/${WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-5 rounded-xl bg-card border border-border hover:border-accent transition-all group"
              >
                <div className="h-12 w-12 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <MessageCircle className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="font-display font-semibold text-foreground">WhatsApp us instantly</p>
                  <p className="font-body text-sm text-muted-foreground">Avg. reply &lt; 5 minutes (9am–10pm NPT)</p>
                </div>
                <Send className="h-4 w-4 text-muted-foreground group-hover:text-accent transition-colors" />
              </a>

              <a
                href={`tel:${PHONE}`}
                className="flex items-center gap-4 p-5 rounded-xl bg-card border border-border hover:border-accent transition-all group"
              >
                <div className="h-12 w-12 rounded-full bg-accent/15 text-accent flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Phone className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="font-display font-semibold text-foreground">Call directly</p>
                  <p className="font-body text-sm text-muted-foreground">{PHONE}</p>
                </div>
              </a>

              <a
                href="mailto:himalayansynctreks@gmail.com"
                className="flex items-center gap-4 p-5 rounded-xl bg-card border border-border hover:border-accent transition-all group"
              >
                <div className="h-12 w-12 rounded-full bg-primary/15 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Mail className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="font-display font-semibold text-foreground">Email us</p>
                  <p className="font-body text-sm text-muted-foreground">himalayansynctreks@gmail.com</p>
                </div>
              </a>
            </div>
          </div>

          {/* Right: Micro form */}
          <div className="bg-card border border-border rounded-3xl p-8 md:p-10 shadow-lg w-full max-w-full overflow-hidden flex flex-col justify-center">
            {sent ? (
              <div className="text-center py-10">
                <CheckCircle2 className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
                <h3 className="font-display text-2xl font-bold text-foreground mb-2">Inquiry received</h3>
                <p className="font-body text-muted-foreground">
                  An expert will reach out within 2 hours. Check your inbox (and spam, just in case).
                </p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                <h3 className="font-display text-2xl font-bold text-foreground mb-1">Request a callback</h3>
                <p className="font-body text-sm text-muted-foreground mb-4">
                  Drop a note and we'll get back within 2 hours.
                </p>
                <div>
                  <label className="font-body text-sm text-foreground mb-1.5 block">Your name</label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Jane Trekker"
                    required
                  />
                </div>
                <div>
                  <label className="font-body text-sm text-foreground mb-1.5 block">Email</label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@email.com"
                    required
                  />
                </div>
                <div>
                  <label className="font-body text-sm text-foreground mb-1.5 block">What are you dreaming of?</label>
                  <Textarea
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Annapurna in October, group of 4, moderate pace…"
                    rows={4}
                  />
                </div>
                <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90 py-6">
                  <Send className="h-4 w-4 mr-2" /> Send my request
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TalkToExpert;
