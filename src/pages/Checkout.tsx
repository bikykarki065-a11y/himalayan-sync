import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft, Lock, CreditCard, Building2, ShieldCheck, Copy, CheckCircle2,
  CalendarDays, Users, Mountain, Loader2,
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
import { trips as catalogTrips } from "@/data/tripCatalog";

type Gateway = "card" | "paypal" | "bank";

const COUNTRIES = [
  "United States", "United Kingdom", "Canada", "Australia", "Germany", "France",
  "Spain", "Italy", "Netherlands", "Japan", "Singapore", "India", "Nepal", "Other",
];

const BANK_DETAILS = {
  accountName: "Himalayan Sync Treks Pvt. Ltd.",
  bankName: "Nepal Investment Mega Bank",
  accountNumber: "0123456789012",
  swift: "NIBLNPKT",
  branch: "Thamel Branch, Kathmandu",
  reference: "Use your booking confirmation ID as reference.",
};

const Checkout = () => {
  const { slug = "" } = useParams();
  const navigate = useNavigate();

  const trip = useMemo(() => catalogTrips.find((t) => t.slug === slug), [slug]);

  // form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [groupSize, setGroupSize] = useState(1);
  const [departureDate, setDepartureDate] = useState("");
  const [notes, setNotes] = useState("");

  // payment
  const [gateway, setGateway] = useState<Gateway>("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!trip) {
      toast.error("Trip not found");
      navigate("/treks");
    }
  }, [trip, navigate]);

  const basePrice = trip?.priceFromUSD ?? 0;
  const subtotal = basePrice * groupSize;
  const groupDiscount = groupSize >= 4 ? subtotal * 0.1 : groupSize >= 2 ? subtotal * 0.05 : 0;
  const addons = 0;
  const total = Math.max(0, subtotal - groupDiscount + addons);

  const copy = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    toast.success(`${key} copied`);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !country) {
      toast.error("Please fill in all contact details.");
      return;
    }
    if (gateway === "card" && (!cardNumber || !cardExp || !cardCvc)) {
      toast.error("Please enter your card details.");
      return;
    }
    setSubmitting(true);
    // UI-only stub — real Stripe/PayPal/Bank wiring happens via Lovable Cloud + edge functions.
    await new Promise((r) => setTimeout(r, 900));
    setSubmitting(false);
    if (gateway === "paypal") {
      toast.success("Redirecting to PayPal sandbox…");
    } else if (gateway === "bank") {
      toast.success("Booking reserved — upload your wire receipt to confirm.");
    } else {
      toast.success("Payment authorized — confirmation email sent.");
    }
    navigate("/booking-success", { state: { trekTitle: trip?.title, total } });
  };

  if (!trip) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <Link to={`/treks/${slug}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to trip details
        </Link>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2 break-words"
        >
          Secure Checkout
        </motion.h1>
        <p className="font-body text-muted-foreground mb-10 flex items-center gap-2">
          <Lock className="h-3.5 w-3.5" /> SSL-encrypted · Free cancellation up to 30 days before departure
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ───────────── LEFT: Form + Gateways ───────────── */}
          <form onSubmit={onSubmit} className="lg:col-span-2 space-y-8">

            {/* Contact + Trip details */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="font-display text-xl font-semibold text-foreground mb-6">Traveller details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" required />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@example.com" required />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 0100" required />
                </div>
                <div>
                  <Label htmlFor="country">Country</Label>
                  <Select value={country} onValueChange={setCountry}>
                    <SelectTrigger id="country"><SelectValue placeholder="Select country" /></SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="group">Group size</Label>
                  <Input
                    id="group" type="number" min={1} max={20}
                    value={groupSize}
                    onChange={(e) => setGroupSize(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>
                <div>
                  <Label htmlFor="date">Preferred departure date</Label>
                  <Input id="date" type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="notes">Custom flight or dietary requests</Label>
                  <Textarea
                    id="notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)}
                    placeholder="Vegetarian meals, arriving early from Bangkok, need single-room supplement…"
                  />
                </div>
              </div>
            </section>

            {/* Payment gateways */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="font-display text-xl font-semibold text-foreground mb-2">Payment method</h2>
              <p className="font-body text-sm text-muted-foreground mb-6">
                Pick the option that works for you — all transactions are encrypted.
              </p>

              <RadioGroup value={gateway} onValueChange={(v) => setGateway(v as Gateway)} className="space-y-3">
                {/* Card */}
                <label className={`flex items-start gap-4 rounded-xl border p-4 cursor-pointer transition-colors ${gateway === "card" ? "border-accent bg-accent/5" : "border-border hover:border-accent/40"}`}>
                  <RadioGroupItem value="card" id="pm-card" className="mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CreditCard className="h-4 w-4 text-accent" />
                      <span className="font-body font-semibold text-foreground">Credit / Debit card</span>
                      <Badge variant="secondary" className="text-[10px]">Stripe</Badge>
                    </div>
                    <p className="font-body text-xs text-muted-foreground">Visa, Mastercard, Amex. 3-D Secure where required.</p>

                    {gateway === "card" && (
                      <div className="mt-4 grid grid-cols-6 gap-3">
                        <div className="col-span-6">
                          <Label htmlFor="cc-number" className="text-xs">Card number</Label>
                          <Input id="cc-number" inputMode="numeric" placeholder="1234 5678 9012 3456"
                            value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} />
                        </div>
                        <div className="col-span-3">
                          <Label htmlFor="cc-exp" className="text-xs">Expiration</Label>
                          <Input id="cc-exp" placeholder="MM / YY" value={cardExp} onChange={(e) => setCardExp(e.target.value)} />
                        </div>
                        <div className="col-span-3">
                          <Label htmlFor="cc-cvc" className="text-xs">CVC</Label>
                          <Input id="cc-cvc" inputMode="numeric" placeholder="123" value={cardCvc} onChange={(e) => setCardCvc(e.target.value)} />
                        </div>
                      </div>
                    )}
                  </div>
                </label>

                {/* PayPal */}
                <label className={`flex items-start gap-4 rounded-xl border p-4 cursor-pointer transition-colors ${gateway === "paypal" ? "border-accent bg-accent/5" : "border-border hover:border-accent/40"}`}>
                  <RadioGroupItem value="paypal" id="pm-paypal" className="mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center justify-center h-5 px-2 rounded bg-[#003087] text-white text-[10px] font-bold tracking-wider">PayPal</span>
                      <span className="font-body font-semibold text-foreground">PayPal Express</span>
                      <Badge variant="secondary" className="text-[10px]">Sandbox</Badge>
                    </div>
                    <p className="font-body text-xs text-muted-foreground">
                      You'll be redirected to PayPal to authorize the charge securely.
                    </p>
                  </div>
                </label>

                {/* Bank transfer */}
                <div className={`rounded-xl border ${gateway === "bank" ? "border-accent bg-accent/5" : "border-border"}`}>
                  <label className="flex items-start gap-4 p-4 cursor-pointer">
                    <RadioGroupItem value="bank" id="pm-bank" className="mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Building2 className="h-4 w-4 text-accent" />
                        <span className="font-body font-semibold text-foreground">Direct bank / wire transfer</span>
                      </div>
                      <p className="font-body text-xs text-muted-foreground">
                        Best for large group bookings. Reservation held for 72 hours pending receipt.
                      </p>
                    </div>
                  </label>

                  {gateway === "bank" && (
                    <Accordion type="single" collapsible defaultValue="bank-info" className="px-4 pb-4">
                      <AccordionItem value="bank-info" className="border-0">
                        <AccordionTrigger className="py-3 text-sm">Bank account details</AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2">
                            {Object.entries(BANK_DETAILS).map(([k, v]) => (
                              <div key={k} className="flex items-center justify-between gap-3 bg-background border border-border rounded-lg px-3 py-2">
                                <div className="min-w-0">
                                  <p className="font-body text-[10px] uppercase tracking-wider text-muted-foreground">{k.replace(/([A-Z])/g, " $1")}</p>
                                  <p className="font-body text-sm text-foreground break-words">{v}</p>
                                </div>
                                <Button type="button" size="sm" variant="ghost" onClick={() => copy(k, v)}>
                                  {copiedKey === k ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                                </Button>
                              </div>
                            ))}
                          </div>
                          <div className="mt-4">
                            <Label htmlFor="receipt" className="text-xs">Upload wire receipt (optional)</Label>
                            <Input id="receipt" type="file" accept="image/*,application/pdf" />
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}
                </div>
              </RadioGroup>

              <Button type="submit" disabled={submitting} className="w-full mt-6 h-12 bg-accent text-accent-foreground hover:bg-accent/90">
                {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Processing…</> : `Pay $${total.toLocaleString()}`}
              </Button>
              <p className="font-body text-[11px] text-muted-foreground text-center mt-3 flex items-center justify-center gap-1.5">
                <ShieldCheck className="h-3 w-3" /> Protected by our Travel Confidence guarantee.
              </p>
            </section>
          </form>

          {/* ───────────── RIGHT: Sticky Summary ───────────── */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 bg-card border border-border rounded-2xl overflow-hidden shadow-elevated">
              <div className="bg-primary px-6 py-5">
                <p className="font-body text-[10px] uppercase tracking-[0.3em] text-accent font-semibold mb-1">Your booking</p>
                <h3 className="font-display text-lg font-bold text-primary-foreground break-words">{trip.title}</h3>
                <div className="flex items-center gap-3 mt-3 text-primary-foreground/80 text-xs font-body">
                  <span className="inline-flex items-center gap-1"><Mountain className="h-3 w-3" /> {trip.region}</span>
                  <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" /> {trip.days}d</span>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <Row label="Departure" value={departureDate || "To be confirmed"} icon={<CalendarDays className="h-3.5 w-3.5" />} />
                <Row label="Group size" value={`${groupSize} traveller${groupSize > 1 ? "s" : ""}`} icon={<Users className="h-3.5 w-3.5" />} />

                <div className="border-t border-border pt-4 space-y-2">
                  <Line label={`Base (${groupSize} × $${basePrice.toLocaleString()})`} value={`$${subtotal.toLocaleString()}`} />
                  {groupDiscount > 0 && (
                    <Line label={`Group discount (${groupSize >= 4 ? "10%" : "5%"})`} value={`-$${groupDiscount.toLocaleString()}`} muted />
                  )}
                  <Line label="Add-ons" value={`$${addons.toLocaleString()}`} />
                </div>

                <div className="border-t border-border pt-4 flex items-baseline justify-between">
                  <span className="font-body text-sm font-semibold text-foreground">Total balance due</span>
                  <span className="font-display text-2xl font-bold text-foreground">${total.toLocaleString()}</span>
                </div>

                <ul className="pt-4 space-y-1.5 text-xs font-body text-muted-foreground">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-green-600" /> Free cancellation 30+ days out</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-green-600" /> Best-price guarantee</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-green-600" /> Licensed local guides</li>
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

const Row = ({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="font-body text-xs text-muted-foreground inline-flex items-center gap-1.5">{icon} {label}</span>
    <span className="font-body text-sm text-foreground text-right break-words">{value}</span>
  </div>
);

const Line = ({ label, value, muted = false }: { label: string; value: string; muted?: boolean }) => (
  <div className="flex items-center justify-between">
    <span className={`font-body text-sm ${muted ? "text-muted-foreground" : "text-foreground"}`}>{label}</span>
    <span className={`font-body text-sm ${muted ? "text-green-700" : "text-foreground"}`}>{value}</span>
  </div>
);

export default Checkout;
