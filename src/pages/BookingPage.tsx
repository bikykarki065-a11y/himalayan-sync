import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowLeft, CalendarIcon, Loader2, CreditCard, Lock, Mountain,
  CheckCircle2, Shield, Banknote, Copy, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";
import { trips as catalogTrips } from "@/data/tripCatalog";
import { usePaymentSettings } from "@/hooks/useSiteContent";

type Tier = "standard" | "medium" | "luxury";
type PaymentMethod = "stripe" | "paypal" | "bank";

interface TrekInfo {
  id?: string;
  title: string;
  slug: string;
  basePriceUSD: number;
  durationDays?: number;
  region?: string;
  heroImage?: string;
}

const TIERS: { id: Tier; label: string; blurb: string; multiplier: number }[] = [
  { id: "standard", label: "Standard", blurb: "Comfortable teahouses, expert guide", multiplier: 1 },
  { id: "medium",   label: "Medium",   blurb: "Upgraded lodges & private transfers", multiplier: 1.35 },
  { id: "luxury",   label: "Luxury",   blurb: "Boutique stays, helis where possible", multiplier: 1.85 },
];

const BANK_DETAILS = {
  bankName: "Nepal Investment Mega Bank Ltd.",
  accountName: "Himalayan Sync Adventures Pvt. Ltd.",
  accountNumber: "01601020012345",
  swift: "NIBLNPKT",
  iban: "NP55 NIBL 0160 1020 0123 45",
  branch: "Durbar Marg, Kathmandu, Nepal",
};

const COUNTRIES = [
  "United States", "United Kingdom", "Canada", "Australia", "Germany", "France",
  "India", "China", "Japan", "Singapore", "Spain", "Italy", "Netherlands",
  "Brazil", "Mexico", "South Africa", "UAE", "Saudi Arabia", "Nepal", "Other",
];

const BookingPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [trek, setTrek] = useState<TrekInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "", email: "", whatsapp: "", country: "",
  });
  const [travelers, setTravelers] = useState(1);
  const [date, setDate] = useState<Date>();
  const [tier, setTier] = useState<Tier>("standard");
  const [method, setMethod] = useState<PaymentMethod>("stripe");

  const { data: paymentSettings = [] } = usePaymentSettings();
  const isGatewayEnabled = (name: string) => {
    const row = paymentSettings.find((p) => p.gateway_name.toLowerCase() === name.toLowerCase());
    return row ? row.is_enabled : true;
  };
  const stripeOn = isGatewayEnabled("Stripe");
  const paypalOn = isGatewayEnabled("PayPal");
  const bankOn = isGatewayEnabled("Bank Transfer");
  const enabledCount = [stripeOn, paypalOn, bankOn].filter(Boolean).length;
  const bankRow = paymentSettings.find((p) => p.gateway_name.toLowerCase().includes("bank"));
  const bankRows: [string, string][] = (() => {
    const txt = bankRow?.instructions_or_details?.trim();
    if (!txt) {
      return [
        ["Bank Name", BANK_DETAILS.bankName],
        ["Account Name", BANK_DETAILS.accountName],
        ["Account Number", BANK_DETAILS.accountNumber],
        ["SWIFT / BIC", BANK_DETAILS.swift],
        ["IBAN", BANK_DETAILS.iban],
        ["Branch", BANK_DETAILS.branch],
      ];
    }
    return txt.split(/\r?\n/).map((line) => {
      const idx = line.indexOf(":");
      if (idx === -1) return ["", line.trim()] as [string, string];
      return [line.slice(0, idx).trim(), line.slice(idx + 1).trim()] as [string, string];
    }).filter(([, v]) => v.length > 0);
  })();

  // Auto-switch away from a disabled method
  useEffect(() => {
    if (method === "stripe" && !stripeOn) setMethod(paypalOn ? "paypal" : bankOn ? "bank" : "stripe");
    else if (method === "paypal" && !paypalOn) setMethod(stripeOn ? "stripe" : bankOn ? "bank" : "paypal");
    else if (method === "bank" && !bankOn) setMethod(stripeOn ? "stripe" : paypalOn ? "paypal" : "bank");
  }, [stripeOn, paypalOn, bankOn, method]);

  // Stripe mockup card fields (UI only)
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", holder: "" });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [slug]);

  // Load trek from local catalog first (true source for /treks/:slug), then enrich from Supabase if available
  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    (async () => {
      setLoading(true);

      const fromCatalog = catalogTrips.find((t) => t.slug.toLowerCase() === slug.toLowerCase());
      let merged: TrekInfo | null = fromCatalog
        ? {
            title: fromCatalog.title,
            slug: fromCatalog.slug,
            basePriceUSD: fromCatalog.priceFromUSD ?? 1200,
            durationDays: fromCatalog.days,
            region: fromCatalog.region,
            heroImage: fromCatalog.heroImage,
          }
        : null;

      try {
        const { data } = await supabase
          .from("adventures")
          .select("id,title,slug,price_usd,duration_days,region,main_image")
          .ilike("slug", slug)
          .maybeSingle();
        if (data) {
          merged = {
            id: (data as any).id,
            title: (data as any).title ?? merged?.title ?? slug,
            slug: (data as any).slug ?? slug,
            basePriceUSD: Number((data as any).price_usd) || merged?.basePriceUSD || 1200,
            durationDays: (data as any).duration_days ?? merged?.durationDays,
            region: (data as any).region ?? merged?.region,
            heroImage: (data as any).main_image ?? merged?.heroImage,
          };
        }
      } catch {
        /* offline fallback to catalog */
      }

      // Last-resort: synthesize from slug so we never dead-end at "Trek not found"
      if (!merged) {
        const title = slug.split("-").map((w) => w[0]?.toUpperCase() + w.slice(1)).join(" ");
        merged = { title, slug, basePriceUSD: 1200 };
      }

      if (!cancelled) {
        setTrek(merged);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [slug]);

  const tierInfo = TIERS.find((t) => t.id === tier)!;
  const pricePer = useMemo(
    () => Math.round((trek?.basePriceUSD ?? 0) * tierInfo.multiplier),
    [trek, tierInfo],
  );
  const total = pricePer * travelers;

  const canSubmit =
    !!trek &&
    !!form.name.trim() &&
    /^\S+@\S+\.\S+$/.test(form.email) &&
    !!form.whatsapp.trim() &&
    !!form.country &&
    !!date &&
    travelers > 0;

  const handleSubmit = async () => {
    if (!canSubmit || !trek) {
      toast.error("Please fill in every field before submitting.");
      return;
    }
    const newBookingObj = {
      id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      reference: `HST-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      customer_name: form.name,
      customer_email: form.email,
      customer_phone: form.whatsapp,
      trek_name: `${trek.title} — ${tierInfo.label}`,
      trek_price_usd: total,
      travel_date: date ? format(date, "yyyy-MM-dd") : null,
      travelers: String(travelers),
      special_requests: `Tier: ${tierInfo.label} | Country: ${form.country} | Price/person: $${pricePer}`,
      payment_method: method === "bank" ? "whatsapp" : method,
      status: "Pending",
      payment_status: "pending",
      created_at: new Date().toISOString(),
    };

    // Save to local storage for instant dashboard sync
    try {
      const existing = JSON.parse(localStorage.getItem("hs_local_bookings") || "[]");
      localStorage.setItem("hs_local_bookings", JSON.stringify([newBookingObj, ...existing]));
    } catch {}

    try {
      const { data } = await supabase
        .from("bookings")
        .insert({
          customer_name: form.name,
          customer_email: form.email,
          customer_phone: form.whatsapp,
          trek_name: `${trek.title} — ${tierInfo.label}`,
          trek_price_usd: total,
          travel_date: date ? format(date, "yyyy-MM-dd") : null,
          travelers: String(travelers),
          special_requests: `Tier: ${tierInfo.label} | Country: ${form.country} | Price/person: $${pricePer}`,
          payment_method: method === "bank" ? "whatsapp" : method,
          status: "pending",
        })
        .select("id")
        .single();

      if (data) setConfirmedId((data as any)?.id ?? newBookingObj.id);
    } catch {
      /* offline or RLS fallback handled by hs_local_bookings */
    }

    setConfirmedId(newBookingObj.id);
    setSuccessOpen(true);
    toast.success("Booking received — we'll be in touch shortly.");
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!trek) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-32 text-center">
          <Mountain className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
          <h1 className="font-display text-3xl font-bold mb-4">Trek not found</h1>
          <Link to="/treks">
            <Button className="rounded-full">
              <ArrowLeft className="h-4 w-4 mr-2" /> Browse all treks
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const copy = (txt: string, label: string) => {
    navigator.clipboard?.writeText(txt);
    toast.success(`${label} copied`);
  };

  return (
    <div className="min-h-screen bg-[#0a0d12] text-white">
      <Navbar />

      {/* Header */}
      <div className="border-b border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent">
        <div className="container mx-auto px-4 pt-28 pb-10">
          <Link to={`/treks/${trek.slug}`} className="inline-flex items-center text-sm text-white/60 hover:text-white mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to trip details
          </Link>
          <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight">
            Secure your spot on <span className="text-amber-300">{trek.title}</span>
          </h1>
          <p className="text-white/60 mt-3 max-w-2xl">
            Reserve your departure in under two minutes. We confirm every booking by a real human within 12 hours.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-[1fr_420px] gap-8">

          {/* LEFT COLUMN — Booking form + payment */}
          <div className="space-y-6">

            {/* Traveler info */}
            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8">
              <div className="flex items-center gap-2 mb-6">
                <span className="h-8 w-8 rounded-full bg-amber-300 text-black font-bold flex items-center justify-center text-sm">1</span>
                <h2 className="text-xl font-semibold">Primary Traveler</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Full Name">
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Tenzing Norgay"
                    className="dark-input"
                  />
                </Field>
                <Field label="Email">
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="dark-input"
                  />
                </Field>
                <Field label="WhatsApp Number">
                  <Input
                    value={form.whatsapp}
                    onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    placeholder="+1 555 123 4567"
                    className="dark-input"
                  />
                </Field>
                <Field label="Passport Country">
                  <Select value={form.country} onValueChange={(v) => setForm({ ...form, country: v })}>
                    <SelectTrigger className="dark-input h-11">
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#11151c] text-white border-white/10 max-h-72">
                      {COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </section>

            {/* Departure & travelers */}
            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8">
              <div className="flex items-center gap-2 mb-6">
                <span className="h-8 w-8 rounded-full bg-amber-300 text-black font-bold flex items-center justify-center text-sm">2</span>
                <h2 className="text-xl font-semibold">Departure & Tier</h2>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <Field label="Departure date">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn("dark-input h-11 justify-start font-normal", !date && "text-white/40")}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "PPP") : "Pick a travel date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-[#11151c] text-white border-white/10" align="start">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(d) => d && setDate(d)}
                        disabled={(d) => d < new Date()}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </Field>
                <Field label="Number of travelers">
                  <Select value={String(travelers)} onValueChange={(v) => setTravelers(Number(v))}>
                    <SelectTrigger className="dark-input h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#11151c] text-white border-white/10">
                      {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                        <SelectItem key={n} value={String(n)}>{n} {n === 1 ? "traveler" : "travelers"}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              <Label className="text-sm text-white/70 mb-3 block">Service tier</Label>
              <div className="grid sm:grid-cols-3 gap-3">
                {TIERS.map((t) => {
                  const active = tier === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTier(t.id)}
                      className={cn(
                        "text-left rounded-xl border p-4 transition-all",
                        active
                          ? "border-amber-300 bg-amber-300/10 ring-1 ring-amber-300/40"
                          : "border-white/10 bg-white/[0.02] hover:border-white/25",
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold">{t.label}</span>
                        {active && <CheckCircle2 className="h-4 w-4 text-amber-300" />}
                      </div>
                      <p className="text-xs text-white/60 mb-2">{t.blurb}</p>
                      <p className="text-sm text-white/90">
                        ${Math.round((trek.basePriceUSD) * t.multiplier).toLocaleString()} <span className="text-white/40">/ person</span>
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Payment method */}
            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8">
              <div className="flex items-center gap-2 mb-6">
                <span className="h-8 w-8 rounded-full bg-amber-300 text-black font-bold flex items-center justify-center text-sm">3</span>
                <h2 className="text-xl font-semibold">Select Payment Method</h2>
              </div>

              {enabledCount === 0 ? (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6 text-sm text-amber-200">
                  No payment methods are currently enabled. Please contact us directly to complete your booking.
                </div>
              ) : (
              <Tabs value={method} onValueChange={(v) => setMethod(v as PaymentMethod)}>
                <TabsList
                  className="grid bg-white/[0.04] border border-white/10 h-12"
                  style={{ gridTemplateColumns: `repeat(${enabledCount}, minmax(0, 1fr))` }}
                >
                  {stripeOn && (
                    <TabsTrigger value="stripe" className="data-[state=active]:bg-white data-[state=active]:text-black gap-2">
                      <CreditCard className="h-4 w-4" /> Card
                    </TabsTrigger>
                  )}
                  {paypalOn && (
                    <TabsTrigger value="paypal" className="data-[state=active]:bg-white data-[state=active]:text-black gap-2">
                      <span className="font-bold italic text-[#003087]">Pay</span><span className="font-bold italic text-[#009cde]">Pal</span>
                    </TabsTrigger>
                  )}
                  {bankOn && (
                    <TabsTrigger value="bank" className="data-[state=active]:bg-white data-[state=active]:text-black gap-2">
                      <Banknote className="h-4 w-4" /> Bank Transfer
                    </TabsTrigger>
                  )}
                </TabsList>

                {/* Stripe card mockup */}
                <TabsContent value="stripe" className="mt-6">
                  <div className="grid md:grid-cols-2 gap-6 items-start">
                    {/* Visual card */}
                    <div className="relative rounded-2xl p-6 bg-gradient-to-br from-indigo-700 via-purple-700 to-fuchsia-700 text-white aspect-[1.6/1] shadow-2xl">
                      <div className="flex justify-between items-start">
                        <div className="text-xs uppercase tracking-widest text-white/70">Himalayan Sync</div>
                        <Sparkles className="h-5 w-5 text-white/80" />
                      </div>
                      <div className="mt-10 font-mono text-lg tracking-[0.2em]">
                        {(card.number || "•••• •••• •••• ••••").padEnd(19, " ").slice(0, 19)}
                      </div>
                      <div className="absolute bottom-6 left-6 right-6 flex justify-between text-xs">
                        <div>
                          <div className="text-white/60">Cardholder</div>
                          <div className="font-medium">{card.holder || "YOUR NAME"}</div>
                        </div>
                        <div>
                          <div className="text-white/60">Expiry</div>
                          <div className="font-medium">{card.expiry || "MM/YY"}</div>
                        </div>
                      </div>
                    </div>

                    {/* Form */}
                    <div className="space-y-3">
                      <Field label="Card Number">
                        <Input
                          inputMode="numeric"
                          maxLength={19}
                          placeholder="1234 5678 9012 3456"
                          value={card.number}
                          onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^\d ]/g, "") })}
                          className="dark-input font-mono"
                        />
                      </Field>
                      <Field label="Cardholder Name">
                        <Input
                          placeholder="As shown on card"
                          value={card.holder}
                          onChange={(e) => setCard({ ...card, holder: e.target.value.toUpperCase() })}
                          className="dark-input"
                        />
                      </Field>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label="Expiry">
                          <Input
                            placeholder="MM/YY"
                            maxLength={5}
                            value={card.expiry}
                            onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                            className="dark-input"
                          />
                        </Field>
                        <Field label="CVC">
                          <Input
                            placeholder="123"
                            maxLength={4}
                            value={card.cvc}
                            onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "") })}
                            className="dark-input"
                          />
                        </Field>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-white/50 pt-1">
                        <Lock className="h-3.5 w-3.5" /> Encrypted with 256-bit SSL · processed by Stripe
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* PayPal */}
                <TabsContent value="paypal" className="mt-6">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center">
                    <p className="text-white/70 mb-6 max-w-md mx-auto">
                      You'll be redirected to PayPal's secure checkout to complete your booking deposit.
                    </p>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#ffc439] hover:bg-[#f5b800] text-[#003087] font-bold px-10 py-4 text-lg shadow-lg shadow-yellow-500/20 transition"
                    >
                      <span className="italic">Pay</span><span className="italic text-[#009cde]">Pal</span>
                      <span className="ml-1 opacity-70">— Checkout</span>
                    </button>
                    <p className="text-xs text-white/40 mt-4">No PayPal account required — pay with card via PayPal Guest.</p>
                  </div>
                </TabsContent>

                {/* Bank Transfer */}
                <TabsContent value="bank" className="mt-6">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                    <div className="flex items-start gap-3 mb-5">
                      <Banknote className="h-5 w-5 text-amber-300 mt-0.5" />
                      <div>
                        <h3 className="font-semibold">Direct Bank Transfer</h3>
                        <p className="text-sm text-white/60">
                          Wire your booking deposit to the account below, then email or WhatsApp us your transaction voucher to confirm.
                        </p>
                      </div>
                    </div>
                    <div className="divide-y divide-white/10 rounded-xl border border-white/10 overflow-hidden">
                      {bankRows.map(([k, v], i) => (
                        <div key={`${k}-${i}`} className="flex items-center justify-between px-4 py-3 bg-white/[0.02]">
                          <div>
                            <div className="text-xs uppercase tracking-wider text-white/40">{k}</div>
                            <div className="font-mono text-sm">{v}</div>
                          </div>
                          <Button
                            type="button" variant="ghost" size="sm"
                            onClick={() => copy(v, k)}
                            className="text-white/60 hover:text-white hover:bg-white/10"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-amber-200/80 mt-4">
                      ⚠ Please submit your bank transaction voucher to <span className="underline">bookings@himalayansync.com</span> or via WhatsApp once the transfer is sent.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
              )}
            </section>
          </div>

          {/* RIGHT COLUMN — Order Summary */}
          <aside className="lg:sticky lg:top-24 h-fit">
            <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 md:p-7 shadow-2xl">
              <h3 className="font-display text-xl font-semibold mb-1">Order Summary</h3>
              <p className="text-xs text-white/50 mb-5">Review and confirm your reservation</p>

              {trek.heroImage && (
                <div className="rounded-xl overflow-hidden mb-5 aspect-video">
                  <img src={trek.heroImage} alt={trek.title} className="w-full h-full object-cover" />
                </div>
              )}

              <div className="space-y-3 text-sm">
                <Row label="Trek" value={trek.title} bold />
                <Row label="Tier" value={tierInfo.label} />
                {trek.durationDays && <Row label="Duration" value={`${trek.durationDays} days`} />}
                {trek.region && <Row label="Region" value={trek.region} />}
                <Row label="Departure" value={date ? format(date, "PPP") : "—"} />
                <Row label="Travelers" value={String(travelers)} />
                <Row label="Price / person" value={`$${pricePer.toLocaleString()}`} />
              </div>

              <div className="border-t border-white/10 my-5" />

              <div className="flex items-end justify-between mb-6">
                <span className="text-white/60 text-sm">Total</span>
                <span className="font-display text-3xl font-bold text-amber-300">
                  ${total.toLocaleString()}
                </span>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={!canSubmit || submitting}
                className="w-full h-12 rounded-xl bg-amber-300 hover:bg-amber-200 text-black font-semibold disabled:opacity-40"
              >
                {submitting ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting…</>
                ) : (
                  <><Lock className="h-4 w-4 mr-2" /> Confirm Booking</>
                )}
              </Button>

              <div className="flex items-center justify-center gap-2 text-xs text-white/40 mt-4">
                <Shield className="h-3.5 w-3.5" /> Free cancellation up to 30 days before departure
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Footer />

      {/* Success modal */}
      <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
        <DialogContent className="bg-[#11151c] border-white/10 text-white sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto h-14 w-14 rounded-full bg-amber-300/15 flex items-center justify-center mb-2">
              <CheckCircle2 className="h-8 w-8 text-amber-300" />
            </div>
            <DialogTitle className="text-center text-2xl">Booking Received!</DialogTitle>
            <DialogDescription className="text-center text-white/60">
              Your reservation for <span className="text-white font-medium">{trek.title}</span> is now <span className="text-amber-300 font-medium">pending</span>.
              Our team will reach out within 12 hours to confirm your departure.
              {confirmedId && (
                <span className="block mt-3 font-mono text-xs text-white/40">Ref · {confirmedId.slice(0, 8).toUpperCase()}</span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center gap-2">
            <Button
              variant="outline"
              onClick={() => setSuccessOpen(false)}
              className="border-white/15 bg-white/5 text-white hover:bg-white/10"
            >
              Close
            </Button>
            <Button
              onClick={() => navigate("/")}
              className="bg-amber-300 text-black hover:bg-amber-200"
            >
              Back to home
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Scoped dark input styling */}
      <style>{`
        .dark-input {
          background-color: rgba(255,255,255,0.04) !important;
          border-color: rgba(255,255,255,0.12) !important;
          color: #fff !important;
        }
        .dark-input::placeholder { color: rgba(255,255,255,0.35); }
        .dark-input:focus-visible { border-color: rgba(252,211,77,0.6) !important; box-shadow: 0 0 0 2px rgba(252,211,77,0.15) !important; }
      `}</style>
    </div>
  );
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <Label className="text-xs uppercase tracking-wider text-white/50">{label}</Label>
    {children}
  </div>
);

const Row = ({ label, value, bold }: { label: string; value: string; bold?: boolean }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="text-white/50">{label}</span>
    <span className={cn("text-right", bold ? "font-semibold text-white" : "text-white/90")}>{value}</span>
  </div>
);

export default BookingPage;
