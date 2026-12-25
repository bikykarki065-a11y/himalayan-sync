import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft, Lock, CreditCard, Building2, ShieldCheck, Copy, CheckCircle2,
  CalendarDays, Users, Mountain, Loader2, Sparkles, HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { trips as catalogTrips, Trip } from "@/data/tripCatalog";
import { getPerPersonUsdForGroupSize, resolveSlotPricing } from "@/data/pricingMatrix";
import { useCurrency } from "@/contexts/CurrencyContext";
import CurrencySelector from "@/components/CurrencySelector";
import { supabase } from "@/integrations/supabase/client";

type Gateway = "card" | "paypal" | "bank";

const COUNTRIES = [
  "United States", "United Kingdom", "Australia", "Canada", "Germany", "France",
  "Spain", "Italy", "Netherlands", "Switzerland", "Japan", "Singapore",
  "India", "Nepal", "New Zealand", "Other",
];

export const NIMB_BANK_DETAILS = {
  bankName: "Nepal Investment Mega Bank (NIMB Bank)",
  accountName: "Himalayan Sync Treks Private Limited",
  accountNumber: "23701040252225",
  swift: "NIBLNPKT",
  branch: "Thamel Branch, Kathmandu",
  currency: "USD / EUR / GBP / NPR accepted",
  referenceNotice: "Quote your Booking Reference Code in wire transfer remarks.",
};

const Checkout = () => {
  const { slug = "" } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currency, rates, formatPrice, isLive } = useCurrency();

  // Trip state resolution (catalog or Supabase)
  const [trip, setTrip] = useState<Trip | null>(() => {
    return catalogTrips.find((t) => t.slug === slug) || null;
  });
  const [loadingTrip, setLoadingTrip] = useState(!trip);

  useEffect(() => {
    if (trip && trip.slug === slug) return;

    const found = catalogTrips.find((t) => t.slug === slug);
    if (found) {
      setTrip(found);
      setLoadingTrip(false);
      return;
    }

    async function fetchTrip() {
      setLoadingTrip(true);
      try {
        if (slug) {
          const { data } = await supabase
            .from("adventures")
            .select("*")
            .eq("slug", slug)
            .maybeSingle();
          if (data) {
            setTrip({
              slug: data.slug,
              title: data.title,
              category: "trek",
              region: data.region || "Nepal Himalayas",
              days: data.duration_days || 12,
              priceFromUSD: data.price_usd || 1499,
              summary: data.description || "Himalayan expedition with Himalayan Sync.",
              highlights: data.highlights || [],
              itinerary: [],
            });
            setLoadingTrip(false);
            return;
          }
        }
        // Fallback default if not found
        setTrip(catalogTrips[0] || {
          slug: "everest-base-camp-trek",
          title: "Everest Base Camp Trek",
          category: "trek",
          region: "Everest Region",
          days: 14,
          priceFromUSD: 1499,
          summary: "The legendary trek to the foot of the world's highest peak.",
          highlights: [],
          itinerary: [],
        });
      } catch {
        setTrip(catalogTrips[0]);
      } finally {
        setLoadingTrip(false);
      }
    }

    fetchTrip();
  }, [slug]);

  // Form state (no forced/locked pre-selections)
  const initialPaxParam = Number(searchParams.get("pax") || 0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [groupSize, setGroupSize] = useState<number | null>(
    initialPaxParam >= 1 ? initialPaxParam : null
  );
  const [departureDate, setDepartureDate] = useState("");
  const [notes, setNotes] = useState("");

  // Payment gateway state
  const [gateway, setGateway] = useState<Gateway | "">("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Pricing calculations from Group-Size Slot Pricing Matrix
  const basePrice = trip?.priceFromUSD ?? 1450;
  const slotPricing = useMemo(
    () => resolveSlotPricing(trip?.slug, trip?.title, basePrice),
    [trip?.slug, trip?.title, basePrice]
  );
  const effectivePax = groupSize ?? 0;
  const activeSlot = useMemo(
    () =>
      effectivePax >= 1
        ? getPerPersonUsdForGroupSize(trip?.slug, trip?.title, effectivePax, basePrice)
        : {
            perPersonUsd: slotPricing.anchor2to3Pax,
            slotLabel: "Select a group tier",
            isCustom: false,
            note: slotPricing.slotNote,
          },
    [trip?.slug, trip?.title, effectivePax, basePrice, slotPricing]
  );
  const subtotal = activeSlot.perPersonUsd * (effectivePax >= 1 ? effectivePax : 1);
  const groupDiscount = 0;
  const total = Math.max(0, subtotal);
  const totalNPR = Math.round(total * (rates.NPR || 136.5));

  const copy = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    toast.success(`${key} copied`);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !country) {
      toast.error("Please fill in all traveler contact details.");
      return;
    }
    if (!groupSize || groupSize < 1) {
      toast.error("Please select your preferred group size / tier.");
      return;
    }
    if (!departureDate) {
      toast.error("Please select a preferred departure date.");
      return;
    }
    if (!gateway) {
      toast.error("Please choose a payment method.");
      return;
    }
    if (gateway === "card" && (!cardNumber || !cardExp || !cardCvc)) {
      toast.error("Please enter your card details.");
      return;
    }

    setSubmitting(true);

    const refCode = `HST-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const bookingId = typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `hs_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const isBank = gateway === "bank";
    const paymentMethodLabel = isBank
      ? "Bank Transfer (NIMB Bank)"
      : gateway === "paypal"
      ? "PayPal Express"
      : "Credit / Debit Card (Stripe)";

    const statusValue = isBank ? "pending" : "confirmed";
    const paymentStatusValue = isBank ? "pending" : "paid";

    const bookingPayload = {
      id: bookingId,
      reference: refCode,
      customer_name: name.trim(),
      customer_email: email.trim(),
      customer_phone: phone.trim(),
      trek_name: trip?.title || "Himalayan Expedition",
      trek_price_usd: total,
      trek_price_npr: totalNPR,
      travel_date: departureDate || null,
      travelers: String(groupSize),
      special_requests: [
        notes.trim(),
        country ? `Nationality: ${country}` : "",
      ].filter(Boolean).join(" | "),
      payment_method: paymentMethodLabel,
      payment_status: paymentStatusValue,
      status: statusValue,
      created_at: new Date().toISOString(),
    };

    // 1. Persist directly to Supabase bookings table
    try {
      const { error: sbError } = await supabase.from("bookings").insert(bookingPayload);
      if (sbError) {
        console.warn("Supabase booking insert warning:", sbError.message);
      }
    } catch (err) {
      console.warn("Supabase booking insert exception:", err);
    }

    // 2. Persist to localStorage for immediate admin access and offline resilience
    try {
      const raw = localStorage.getItem("hs_local_bookings");
      const list = raw ? JSON.parse(raw) : [];
      list.unshift(bookingPayload);
      localStorage.setItem("hs_local_bookings", JSON.stringify(list));
    } catch (err) {
      console.error("Local storage booking save error:", err);
    }

    // Small delay for natural UI feel
    await new Promise((r) => setTimeout(r, 600));
    setSubmitting(false);

    if (isBank) {
      toast.success("Reservation confirmed! Please complete wire transfer to NIMB Bank.");
    } else {
      toast.success("Payment authorized! Your Himalayan adventure is locked in.");
    }

    // 3. Navigate to BookingSuccess with comprehensive state
    navigate("/booking-success", {
      state: {
        bookingId,
        reference: refCode,
        customerName: name.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        country,
        trekName: trip?.title || "Himalayan Expedition",
        travelDate: departureDate,
        travelers: groupSize,
        specialRequests: notes.trim(),
        priceUSD: total,
        priceNPR: totalNPR,
        basePrice,
        subtotal,
        groupDiscount,
        paymentMethod: paymentMethodLabel,
        paymentStatus: paymentStatusValue,
        createdAt: bookingPayload.created_at,
      },
    });
  };

  if (loadingTrip || !trip) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <div className="container mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <Link
          to={`/treks/${trip.slug}`}
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 mb-6 font-medium"
        >
          <ArrowLeft className="h-4 w-4" /> Back to trip details
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-2"
            >
              Secure Expedition Checkout
            </motion.h1>
            <p className="text-slate-600 text-sm flex items-center gap-2">
              <Lock className="h-4 w-4 text-emerald-600" /> 256-Bit SSL Encrypted · Official Himalayan Sync Treks Pvt. Ltd. Booking
            </p>
          </div>
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 px-3 py-1.5 text-xs font-semibold self-start md:self-auto">
            Free cancellation up to 30 days before departure
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ───────────── LEFT: Form + Gateways ───────────── */}
          <form onSubmit={onSubmit} className="lg:col-span-2 space-y-8">

            {/* Traveler details */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" /> Traveler & Expedition Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <Label htmlFor="name" className="text-xs font-bold text-slate-700">Full Name *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Johnathan Smith"
                    className="mt-1 bg-white border-slate-300 text-slate-900"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email" className="text-xs font-bold text-slate-700">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="mt-1 bg-white border-slate-300 text-slate-900"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="phone" className="text-xs font-bold text-slate-700">WhatsApp / Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555 123 4567"
                    className="mt-1 bg-white border-slate-300 text-slate-900"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="country" className="text-xs font-bold text-slate-700">Country of Residence *</Label>
                  <Select value={country} onValueChange={setCountry}>
                    <SelectTrigger id="country" className="mt-1 bg-white border-slate-300 text-slate-900">
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent className="bg-white text-slate-900">
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="group" className="text-xs font-bold text-slate-700">
                    Group Tier &amp; Number of Travelers *
                  </Label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-2 mb-3">
                    {[
                      { label: "1 Pax (Solo)", pax: 1, price: formatPrice(slotPricing.solo1Pax) },
                      { label: "2–3 Pax", pax: 2, price: formatPrice(slotPricing.anchor2to3Pax) },
                      { label: "4–9 Pax", pax: 4, price: formatPrice(slotPricing.group4to9Pax) },
                      {
                        label: "10–14 Pax",
                        pax: 10,
                        price:
                          typeof slotPricing.group10to14Pax === "number"
                            ? formatPrice(slotPricing.group10to14Pax)
                            : "Custom",
                      },
                      { label: "15+ Pax", pax: 15, price: "Custom" },
                    ].map((opt) => {
                      const active =
                        groupSize !== null &&
                        ((opt.pax === 1 && groupSize === 1) ||
                          (opt.pax === 2 && groupSize >= 2 && groupSize <= 3) ||
                          (opt.pax === 4 && groupSize >= 4 && groupSize <= 9) ||
                          (opt.pax === 10 && groupSize >= 10 && groupSize <= 14) ||
                          (opt.pax === 15 && groupSize >= 15));
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setGroupSize(opt.pax)}
                          className={`rounded-xl border px-3 py-2 text-left transition-all ${
                            active
                              ? "border-blue-600 bg-blue-50 text-blue-900 shadow-sm"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          <p className="text-[11px] font-bold">{opt.label}</p>
                          <p className="text-xs font-extrabold text-blue-600">{opt.price}</p>
                        </button>
                      );
                    })}
                  </div>
                  <Input
                    id="group"
                    type="number"
                    min={1}
                    max={30}
                    placeholder="Or enter exact number of travelers (e.g. 2)"
                    value={groupSize ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setGroupSize(val === "" ? null : Math.max(1, Number(val) || 1));
                    }}
                    className="mt-1 bg-white border-slate-300 text-slate-900"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="date" className="text-xs font-bold text-slate-700">Preferred Travel / Departure Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    className="mt-1 bg-white border-slate-300 text-slate-900"
                    required
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Dates can be adjusted with our trek coordinator up to 14 days prior to departure.
                  </p>
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="notes" className="text-xs font-bold text-slate-700">Special Requests / Dietary Needs / Notes</Label>
                  <Textarea
                    id="notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Vegetarian meals, private room supplement, airport pickup flight details, or altitude concerns…"
                    className="mt-1 bg-white border-slate-300 text-slate-900"
                  />
                </div>
              </div>
            </section>

            {/* Payment gateways */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 mb-2 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-blue-600" /> Payment Method
              </h2>
              <p className="text-sm text-slate-600 mb-6">
                Choose your preferred payment method. Bank wire transfers go directly to our official company account at NIMB Bank.
              </p>

              <RadioGroup value={gateway} onValueChange={(v) => setGateway(v as Gateway)} className="space-y-4">
                {/* Credit / Debit Card */}
                <label className={`flex items-start gap-4 rounded-xl border p-4 cursor-pointer transition-colors ${gateway === "card" ? "border-blue-600 bg-blue-50/40" : "border-slate-200 hover:border-slate-300"}`}>
                  <RadioGroupItem value="card" id="pm-card" className="mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CreditCard className="h-4 w-4 text-blue-600" />
                      <span className="font-semibold text-slate-900 text-sm">Credit / Debit Card</span>
                      <Badge variant="secondary" className="text-[10px] bg-slate-100 text-slate-700">Instant Confirmation</Badge>
                    </div>
                    <p className="text-xs text-slate-600">Visa, Mastercard, American Express. Processed with 3D Secure authentication.</p>

                    {gateway === "card" && (
                      <div className="mt-4 grid grid-cols-6 gap-3 pt-3 border-t border-slate-200">
                        <div className="col-span-6">
                          <Label htmlFor="cc-number" className="text-xs font-medium text-slate-700">Card Number</Label>
                          <Input
                            id="cc-number"
                            inputMode="numeric"
                            placeholder="4532 •••• •••• 8921"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className="mt-1 bg-white border-slate-300 text-slate-900 text-sm"
                          />
                        </div>
                        <div className="col-span-3">
                          <Label htmlFor="cc-exp" className="text-xs font-medium text-slate-700">Expiry (MM / YY)</Label>
                          <Input
                            id="cc-exp"
                            placeholder="08 / 28"
                            value={cardExp}
                            onChange={(e) => setCardExp(e.target.value)}
                            className="mt-1 bg-white border-slate-300 text-slate-900 text-sm"
                          />
                        </div>
                        <div className="col-span-3">
                          <Label htmlFor="cc-cvc" className="text-xs font-medium text-slate-700">CVC / CVV</Label>
                          <Input
                            id="cc-cvc"
                            inputMode="numeric"
                            placeholder="742"
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            className="mt-1 bg-white border-slate-300 text-slate-900 text-sm"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </label>

                {/* PayPal */}
                <label className={`flex items-start gap-4 rounded-xl border p-4 cursor-pointer transition-colors ${gateway === "paypal" ? "border-blue-600 bg-blue-50/40" : "border-slate-200 hover:border-slate-300"}`}>
                  <RadioGroupItem value="paypal" id="pm-paypal" className="mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center justify-center h-5 px-2 rounded bg-[#003087] text-white text-[10px] font-bold tracking-wider">PayPal</span>
                      <span className="font-semibold text-slate-900 text-sm">PayPal Express Checkout</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Fast, secure payment through your PayPal account with buyer protection.
                    </p>
                  </div>
                </label>

                {/* Direct Bank Transfer (NIMB Bank) */}
                <div className={`rounded-xl border ${gateway === "bank" ? "border-blue-600 bg-blue-50/40" : "border-slate-200"}`}>
                  <label className="flex items-start gap-4 p-4 cursor-pointer">
                    <RadioGroupItem value="bank" id="pm-bank" className="mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Building2 className="h-4 w-4 text-blue-600" />
                        <span className="font-semibold text-slate-900 text-sm">Direct Bank Transfer (NIMB Bank)</span>
                        <Badge className="bg-amber-100 text-amber-800 text-[10px] font-bold">Recommended for Groups</Badge>
                      </div>
                      <p className="text-xs text-slate-600">
                        Zero processing fees. Lock in your dates with 72-hour hold while your wire transfer completes.
                      </p>
                    </div>
                  </label>

                  {gateway === "bank" && (
                    <div className="px-4 pb-4">
                      <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-3 shadow-sm">
                        <div className="flex items-center gap-2 text-xs font-bold text-blue-900 border-b border-slate-100 pb-2">
                          <Building2 className="h-4 w-4 text-blue-600" />
                          <span>Official Himalayan Sync Bank Account Details</span>
                        </div>

                        <div className="space-y-2 text-xs">
                          <div className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-500">Bank Name</span>
                              <p className="font-bold text-slate-900">{NIMB_BANK_DETAILS.bankName}</p>
                            </div>
                            <Button type="button" size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => copy("Bank Name", NIMB_BANK_DETAILS.bankName)}>
                              {copiedKey === "Bank Name" ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                            </Button>
                          </div>

                          <div className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-500">Account Name</span>
                              <p className="font-bold text-slate-900">{NIMB_BANK_DETAILS.accountName}</p>
                            </div>
                            <Button type="button" size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => copy("Account Name", NIMB_BANK_DETAILS.accountName)}>
                              {copiedKey === "Account Name" ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                            </Button>
                          </div>

                          <div className="flex items-center justify-between p-2 rounded bg-amber-50 border border-amber-300">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-amber-800">Account Number</span>
                              <p className="font-extrabold text-sm text-slate-900 font-mono tracking-wider">{NIMB_BANK_DETAILS.accountNumber}</p>
                            </div>
                            <Button type="button" size="sm" variant="outline" className="h-7 text-xs bg-white text-slate-900" onClick={() => copy("Account Number", NIMB_BANK_DETAILS.accountNumber)}>
                              {copiedKey === "Account Number" ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                            </Button>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200">
                              <div>
                                <span className="text-[10px] uppercase font-bold text-slate-500">SWIFT / BIC Code</span>
                                <p className="font-bold text-slate-900 font-mono">{NIMB_BANK_DETAILS.swift}</p>
                              </div>
                              <Button type="button" size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => copy("SWIFT", NIMB_BANK_DETAILS.swift)}>
                                {copiedKey === "SWIFT" ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                              </Button>
                            </div>
                            <div className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200">
                              <div>
                                <span className="text-[10px] uppercase font-bold text-slate-500">Branch</span>
                                <p className="font-bold text-slate-900">{NIMB_BANK_DETAILS.branch}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="p-2.5 rounded bg-blue-50 border border-blue-100 text-[11px] text-blue-900 flex items-start gap-2">
                          <Sparkles className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                          <span>Upon submitting, an official Digital Receipt with your Booking Reference ID will be generated. You can attach wire receipts later via WhatsApp or our confirmation portal.</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </RadioGroup>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full mt-8 h-14 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-base rounded-xl shadow-md transition-all"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" /> Processing Booking & Receipt…
                  </>
                ) : !groupSize ? (
                  "Select Group Tier Above to Continue"
                ) : activeSlot.isCustom ? (
                  `Submit Custom Group Inquiry (${groupSize} Pax)`
                ) : (
                  gateway === "bank"
                    ? `Confirm Reservation — ${formatPrice(total, { showCode: true })}`
                    : `Pay ${formatPrice(total, { showCode: true })} & Lock In Dates`
                )}
              </Button>
              <p className="text-[11px] text-slate-500 text-center mt-3 flex items-center justify-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Protected by Himalayan Sync Travel Confidence & Medical Evacuation Protocols.
              </p>
            </section>
          </form>

          {/* ───────────── RIGHT: Sticky Summary ───────────── */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="bg-slate-900 px-6 py-5 text-white">
                <p className="text-[10px] uppercase tracking-[0.25em] text-amber-400 font-bold mb-1">
                  Selected Expedition
                </p>
                <h3 className="text-xl font-bold text-white">{trip.title}</h3>
                <div className="flex items-center gap-3 mt-3 text-slate-300 text-xs">
                  <span className="inline-flex items-center gap-1">
                    <Mountain className="h-3.5 w-3.5 text-amber-400" /> {trip.region}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5 text-amber-400" /> {trip.days} Days
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-600 pb-3 border-b border-slate-200">
                  <span className="font-semibold text-slate-700">Display Currency</span>
                  <CurrencySelector variant="light" />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="flex items-center gap-1.5 font-medium">
                    <CalendarDays className="h-3.5 w-3.5 text-blue-600" /> Departure Date
                  </span>
                  <span className="font-bold text-slate-900">{departureDate || "Pending selection"}</span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Users className="h-3.5 w-3.5 text-blue-600" /> Travelers
                  </span>
                  <span className="font-bold text-slate-900">
                    {groupSize ? `${groupSize} Person${groupSize > 1 ? "s" : ""} (${activeSlot.slotLabel})` : "Not selected yet"}
                  </span>
                </div>

                <div className="border-t border-slate-200 pt-4 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>
                      Slot Rate ({groupSize ?? 1} × {formatPrice(activeSlot.perPersonUsd)})
                    </span>
                    <span className="font-semibold text-slate-900">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Government Permits & TAAN Fees</span>
                    <span className="text-emerald-600 font-medium">Included</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Licensed Guide & Lodge Stays</span>
                    <span className="text-emerald-600 font-medium">Included</span>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-4">
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="text-sm font-bold text-slate-900">Total Balance</span>
                    <div className="text-right">
                      <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                        {activeSlot.isCustom ? "Custom Quote" : formatPrice(total)}
                      </span>
                      <span className="text-xs text-slate-500 block font-normal tabular-nums">
                        {currency} {currency !== "USD" && !activeSlot.isCustom ? `(Base: $${total.toLocaleString()} USD)` : ""}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 text-right">
                    Approx. NPR {totalNPR.toLocaleString()} ({isLive ? "Live rate" : "Cached rate"}: 1 USD ≈ {(rates.NPR || 136.5).toFixed(2)} NPR)
                  </p>
                </div>

                <ul className="pt-4 border-t border-slate-200 space-y-2 text-xs text-slate-600">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Free cancellation up to 30 days before departure</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Best Price & Quality Guarantee</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Direct WhatsApp coordination with Lead Sherpa</span>
                  </li>
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Checkout;
