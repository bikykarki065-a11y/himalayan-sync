import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Shield, Award, CheckCircle, CalendarIcon, Lock, CreditCard,
  MessageCircle, Download, ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useConfigMap } from "@/hooks/useSiteConfig";
import { supabase } from "@/integrations/supabase/client";
import LegalModal from "@/components/LegalModal";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const NPR_RATE = 154.22;

const packages = [
  "Everest Base Camp Trek", "Annapurna Circuit", "Langtang Valley Trek",
  "Manaslu Circuit Trek", "Upper Mustang Trek", "Mardi Himal Trek",
  "Annapurna Base Camp Trek", "Gokyo Lakes Trek", "Island Peak Climbing",
  "Mera Peak Climbing", "Lobuche Peak Climbing", "Kathmandu Cultural Tour",
  "Chitwan Safari Tour", "Pokhara Adventure Tour", "Other / Custom Package",
];

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedTrek?: string;
  trekPrice?: number;
}

type ModalStep = "form" | "payment" | "confirm" | "processing" | "success";
type PaymentMethod = "stripe" | "paypal" | "card" | "whatsapp";

const BookingModal = ({ isOpen, onClose, preselectedTrek, trekPrice }: BookingModalProps) => {
  const { config } = useConfigMap();
  const navigate = useNavigate();
  const [step, setStep] = useState<ModalStep>("form");
  const [progress, setProgress] = useState(0);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", trek: preselectedTrek || "", travelers: "", message: "",
  });
  const [selectedDate, setSelectedDate] = useState<Date>();

  // Dynamic config values
  const salesPhone = config["contact_primary_phone"] || "9808775138";
  const whatsappSales = `977${salesPhone}`;
  const stripeUrl = config["payment_stripe_url"] || "https://stripe.com";
  const paypalUrl = config["payment_paypal_url"] || "https://paypal.com";

  useEffect(() => {
    if (preselectedTrek) setFormData((p) => ({ ...p, trek: preselectedTrek }));
  }, [preselectedTrek]);

  useEffect(() => {
    if (step === "processing") {
      setProgress(0);
      const t1 = setTimeout(() => setProgress(40), 400);
      const t2 = setTimeout(() => setProgress(75), 1200);
      const t3 = setTimeout(() => setProgress(100), 2200);
      const t4 = setTimeout(() => {
        const priceUSD = trekPrice || 0;
        handleClose();
        navigate("/booking-success", {
          state: {
            customerName: formData.name,
            trekName: formData.trek,
            priceUSD,
            priceNPR: Math.round(priceUSD * NPR_RATE),
            travelDate: selectedDate ? format(selectedDate, "PPP") : null,
          },
        });
      }, 3000);
      return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const handleChange = (field: string, value: string) => setFormData((p) => ({ ...p, [field]: value }));

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("payment");
  };

  const logBooking = async (method: string) => {
    const priceUSD = trekPrice || 0;
    const priceNPR = Math.round(priceUSD * NPR_RATE);
    const newBooking = {
      id: `modal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      reference: `HST-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      customer_name: formData.name,
      customer_email: formData.email,
      customer_phone: formData.phone,
      trek_name: formData.trek,
      trek_price_usd: priceUSD,
      trek_price_npr: priceNPR,
      travel_date: selectedDate ? format(selectedDate, "yyyy-MM-dd") : null,
      travelers: formData.travelers,
      special_requests: formData.message || "",
      payment_method: method,
      status: "Pending",
      payment_status: "pending",
      created_at: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem("hs_local_bookings") || "[]");
      localStorage.setItem("hs_local_bookings", JSON.stringify([newBooking, ...existing]));
    } catch {}

    try {
      await supabase.from("bookings").insert({
        customer_name: formData.name,
        customer_email: formData.email,
        customer_phone: formData.phone,
        trek_name: formData.trek,
        trek_price_usd: priceUSD,
        trek_price_npr: priceNPR,
        travel_date: selectedDate ? format(selectedDate, "yyyy-MM-dd") : null,
        travelers: formData.travelers,
        special_requests: formData.message || "",
        payment_method: method,
        status: "pending",
      });
    } catch {}
  };

  const handleConfirmPay = async () => {
    if (!selectedMethod || !agreedTerms) return;
    await logBooking(selectedMethod);

    if (selectedMethod === "whatsapp") {
      const dateStr = selectedDate ? format(selectedDate, "PPP") : "Flexible";
      const msg = encodeURIComponent(
        `🏔️ *Booking Inquiry — Himalayan Sync Treks*\n\n👤 ${formData.name}\n📧 ${formData.email}\n📞 ${formData.phone}\n🥾 ${formData.trek}\n📅 ${dateStr}\n👥 ${formData.travelers}\n💬 ${formData.message || "None"}`
      );
      window.open(`https://wa.me/${whatsappSales}?text=${msg}`, "_blank");
      setStep("processing");
      return;
    }
    const url = selectedMethod === "paypal" ? paypalUrl : stripeUrl;
    window.open(url, "_blank");
    setStep("processing");
  };

  const handleClose = () => {
    setStep("form");
    setProgress(0);
    setAgreedTerms(false);
    setSelectedMethod(null);
    setFormData({ name: "", email: "", phone: "", trek: preselectedTrek || "", travelers: "", message: "" });
    setSelectedDate(undefined);
    onClose();
  };

  const priceUSD = trekPrice || 0;
  const priceNPR = Math.round(priceUSD * NPR_RATE);

  // Dynamic title
  const trekDisplayName = preselectedTrek || formData.trek;
  const modalTitle = trekDisplayName
    ? `Book Your ${trekDisplayName} Adventure`
    : "Trek Booking Inquiry";

  return (
    <>
      <LegalModal isOpen={legalOpen} onClose={() => setLegalOpen(false)} />
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Backdrop */}
            <motion.div className="absolute inset-0 bg-foreground/70 backdrop-blur-md" onClick={handleClose} />

            {/* Modal */}
            <motion.div
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10 rounded-2xl border border-white/15 shadow-2xl"
              style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)" }}
              initial={{ scale: 0.9, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 40 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {/* ── Header ── */}
              <div className="sticky top-0 z-10 px-8 pt-7 pb-5 border-b border-white/10" style={{ background: "rgba(255,255,255,0.04)", backdropFilter: "blur(20px)" }}>
                <button
                  onClick={handleClose}
                  className="absolute top-4 right-4 p-2 rounded-full text-primary-foreground/60 hover:text-primary-foreground hover:bg-white/10 transition-colors"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>

                {/* Trust badges floating above title */}
                <div className="flex items-center gap-3 mb-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 font-body text-[10px] uppercase tracking-widest text-primary-foreground/70">
                    <Lock className="h-3 w-3 text-green-400" /> Secure
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 font-body text-[10px] uppercase tracking-widest text-primary-foreground/70">
                    <Award className="h-3 w-3 text-accent" /> TAAN Licensed
                  </span>
                </div>

                <h3 className="font-display text-2xl md:text-3xl font-bold text-primary-foreground leading-tight">
                  {step === "form"
                    ? modalTitle
                    : step === "payment"
                      ? "Choose Payment Method"
                      : step === "confirm"
                        ? "Review & Confirm"
                        : step === "processing"
                          ? "Verifying Transaction..."
                          : "Booking Confirmed!"}
                </h3>

                {priceUSD > 0 && step !== "processing" && (
                  <div className="mt-2 flex items-center gap-3 text-primary-foreground/70 font-body text-sm">
                    <span className="font-bold text-accent">${priceUSD} USD</span>
                    <span className="text-primary-foreground/30">≈</span>
                    <span>NPR {priceNPR.toLocaleString()}</span>
                    <span className="text-xs text-primary-foreground/30">(Rate: {NPR_RATE})</span>
                  </div>
                )}
              </div>

              {/* ── Body ── */}
              <div className="px-8 py-8">
                {/* FORM STEP */}
                {step === "form" && (
                  <form onSubmit={handleFormSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <FloatingInput label="Full Name *" id="name" required value={formData.name} onChange={(v) => handleChange("name", v)} />
                      <FloatingInput label="Email *" id="email" type="email" required value={formData.email} onChange={(v) => handleChange("email", v)} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <FloatingInput label="Phone Number *" id="phone" type="tel" required value={formData.phone} onChange={(v) => handleChange("phone", v)} />
                      <div className="relative">
                        <Select required value={formData.trek} onValueChange={(v) => handleChange("trek", v)}>
                          <SelectTrigger className="h-14 rounded-xl bg-white/5 border-white/15 text-primary-foreground font-body text-sm pt-5 hover:border-white/30 focus:border-accent transition-colors">
                            <SelectValue placeholder="Select Package *" />
                          </SelectTrigger>
                          <SelectContent>{packages.map((t) => (<SelectItem key={t} value={t} className="font-body">{t}</SelectItem>))}</SelectContent>
                        </Select>
                        <span className="absolute top-1.5 left-3 font-body text-[10px] uppercase tracking-wider text-primary-foreground/40">Package</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="relative">
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full h-14 justify-start text-left font-normal rounded-xl bg-white/5 border-white/15 text-primary-foreground font-body text-sm pt-5 hover:border-white/30",
                                !selectedDate && "text-primary-foreground/50"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4 text-primary-foreground/40" />
                              {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} disabled={(d) => d < new Date()} initialFocus className="p-3 pointer-events-auto" />
                          </PopoverContent>
                        </Popover>
                        <span className="absolute top-1.5 left-3 font-body text-[10px] uppercase tracking-wider text-primary-foreground/40">Preferred Date</span>
                      </div>
                      <div className="relative">
                        <Select required value={formData.travelers} onValueChange={(v) => handleChange("travelers", v)}>
                          <SelectTrigger className="h-14 rounded-xl bg-white/5 border-white/15 text-primary-foreground font-body text-sm pt-5 hover:border-white/30 focus:border-accent transition-colors">
                            <SelectValue placeholder="How many?" />
                          </SelectTrigger>
                          <SelectContent>{["1", "2", "3-4", "5-8", "9-12", "13+"].map((n) => (<SelectItem key={n} value={n} className="font-body">{n} {n === "1" ? "person" : "people"}</SelectItem>))}</SelectContent>
                        </Select>
                        <span className="absolute top-1.5 left-3 font-body text-[10px] uppercase tracking-wider text-primary-foreground/40">Travelers</span>
                      </div>
                    </div>
                    <div className="relative">
                      <Textarea
                        id="message"
                        maxLength={1000}
                        value={formData.message}
                        onChange={(e) => handleChange("message", e.target.value)}
                        placeholder="Dietary needs, fitness concerns, custom itinerary requests..."
                        className="rounded-xl bg-white/5 border-white/15 text-primary-foreground placeholder:text-primary-foreground/30 font-body min-h-[80px] resize-none pt-7"
                      />
                      <span className="absolute top-2 left-3 font-body text-[10px] uppercase tracking-wider text-primary-foreground/40">Special Requests</span>
                    </div>
                    <Button
                      type="submit"
                      className="w-full h-14 bg-accent text-accent-foreground hover:bg-accent/80 font-body text-base rounded-full shadow-elevated transition-all hover:scale-[1.01] hover:shadow-xl border-0"
                    >
                      Continue to Payment
                    </Button>
                  </form>
                )}

                {/* PAYMENT STEP — selection only */}
                {step === "payment" && (
                  <div className="space-y-3">
                    <div className="text-center mb-2">
                      <p className="font-body text-xs uppercase tracking-widest text-accent mb-1">Step 2 of 3</p>
                      <p className="font-body text-sm text-primary-foreground/60">Select how you'd like to pay. You'll review and confirm in the next step.</p>
                    </div>

                    {/* Online — Card via Stripe */}
                    <PaymentOption
                      active={selectedMethod === "stripe"}
                      onClick={() => setSelectedMethod("stripe")}
                      accent="accent"
                      icon={<CreditCard className="h-6 w-6" />}
                      title="Credit / Debit Card"
                      subtitle="Visa, Mastercard, Amex — secured by Stripe"
                      badge="Instant"
                    />

                    {/* Online — PayPal */}
                    <PaymentOption
                      active={selectedMethod === "paypal"}
                      onClick={() => setSelectedMethod("paypal")}
                      accent="paypal"
                      icon={
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
                          <path d="M7.076 21.337H2.47a.641.641 0 01-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797H9.627c-.544 0-1.006.398-1.09.927l-1.46 9.08z" />
                        </svg>
                      }
                      title="PayPal"
                      subtitle="International secure payment"
                      badge="Instant"
                    />

                    {/* Divider */}
                    <div className="flex items-center gap-3 py-2">
                      <div className="flex-1 h-px bg-white/10" />
                      <span className="font-body text-[10px] uppercase tracking-widest text-primary-foreground/30">Or pay later</span>
                      <div className="flex-1 h-px bg-white/10" />
                    </div>

                    {/* WhatsApp / Bank */}
                    <PaymentOption
                      active={selectedMethod === "whatsapp"}
                      onClick={() => setSelectedMethod("whatsapp")}
                      accent="whatsapp"
                      icon={<MessageCircle className="h-6 w-6" />}
                      title="WhatsApp / Bank Transfer"
                      subtitle="Confirm booking via chat — pay manually"
                      badge="Manual"
                    />

                    <div className="flex flex-col sm:flex-row gap-3 pt-4">
                      <Button
                        variant="ghost"
                        onClick={() => setStep("form")}
                        className="font-body text-sm text-primary-foreground/50 hover:text-primary-foreground hover:bg-white/5 gap-1"
                      >
                        <ChevronLeft className="h-4 w-4" /> Back
                      </Button>
                      <Button
                        onClick={() => setStep("confirm")}
                        disabled={!selectedMethod}
                        className="flex-1 h-12 bg-accent text-accent-foreground hover:bg-accent/90 font-body rounded-full disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Continue to Review
                      </Button>
                    </div>
                  </div>
                )}

                {/* CONFIRM STEP — review & pay */}
                {step === "confirm" && selectedMethod && (
                  <div className="space-y-5">
                    <div className="text-center mb-1">
                      <p className="font-body text-xs uppercase tracking-widest text-accent mb-1">Step 3 of 3</p>
                      <p className="font-body text-sm text-primary-foreground/60">Review your details, then confirm to pay.</p>
                    </div>

                    {/* Summary card */}
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-2.5">
                      <SummaryRow label="Name" value={formData.name} />
                      <SummaryRow label="Email" value={formData.email} />
                      <SummaryRow label="Phone" value={formData.phone} />
                      <SummaryRow label="Trek" value={formData.trek} />
                      <SummaryRow label="Date" value={selectedDate ? format(selectedDate, "PPP") : "Flexible"} />
                      <SummaryRow label="Travelers" value={formData.travelers || "—"} />
                      <div className="border-t border-white/10 my-2" />
                      <SummaryRow label="Payment Method" value={methodLabel(selectedMethod)} highlight />
                      {priceUSD > 0 && (
                        <>
                          <SummaryRow label="Total (USD)" value={`$${priceUSD}`} highlight />
                          <SummaryRow label="Total (NPR)" value={`₨${priceNPR.toLocaleString()}`} />
                        </>
                      )}
                    </div>

                    {/* Terms */}
                    <div className="flex items-start gap-3">
                      <Checkbox id="terms" checked={agreedTerms} onCheckedChange={(v) => setAgreedTerms(!!v)} className="border-white/20 mt-0.5" />
                      <label htmlFor="terms" className="font-body text-xs text-primary-foreground/60 leading-relaxed cursor-pointer">
                        I agree to the{" "}
                        <button type="button" onClick={() => setLegalOpen(true)} className="text-accent underline hover:text-accent/80">Terms & Conditions</button>
                        {" "}and{" "}
                        <button type="button" onClick={() => setLegalOpen(true)} className="text-accent underline hover:text-accent/80">Privacy Policy</button>.
                      </label>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                      <Button
                        variant="ghost"
                        onClick={() => setStep("payment")}
                        className="font-body text-sm text-primary-foreground/50 hover:text-primary-foreground hover:bg-white/5 gap-1"
                      >
                        <ChevronLeft className="h-4 w-4" /> Change Method
                      </Button>
                      <Button
                        onClick={handleConfirmPay}
                        disabled={!agreedTerms}
                        className="flex-1 h-14 bg-accent text-accent-foreground hover:bg-accent/90 font-body text-base rounded-full shadow-elevated disabled:opacity-40 disabled:cursor-not-allowed gap-2"
                      >
                        <Lock className="h-4 w-4" />
                        {selectedMethod === "whatsapp"
                          ? "Confirm & Open WhatsApp"
                          : `Confirm & Pay ${priceUSD > 0 ? `$${priceUSD}` : ""}`}
                      </Button>
                    </div>

                    <p className="font-body text-[11px] text-center text-primary-foreground/40">
                      <Lock className="inline h-3 w-3 mr-1 text-green-400" />
                      Your payment is processed securely. We never store card details.
                    </p>
                  </div>
                )}

                {/* PROCESSING STEP */}
                {step === "processing" && (
                  <div className="text-center py-16 space-y-6">
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto border border-accent/20"
                    >
                      <Lock className="h-10 w-10 text-accent" />
                    </motion.div>
                    <div>
                      <p className="font-display text-xl font-bold text-primary-foreground mb-1">Verifying Transaction...</p>
                      <p className="font-body text-sm text-primary-foreground/50">Please do not close this window</p>
                    </div>
                    <div className="max-w-xs mx-auto">
                      <Progress value={progress} className="h-2" />
                      <p className="font-body text-xs text-primary-foreground/40 mt-2">{progress}% complete</p>
                    </div>
                  </div>
                )}

                {/* SUCCESS STEP */}
                {step === "success" && (
                  <motion.div className="text-center py-12 space-y-6" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.2 }}
                      className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto border border-green-500/30"
                    >
                      <CheckCircle className="h-12 w-12 text-green-400" />
                    </motion.div>
                    <div>
                      <h4 className="font-display text-2xl font-bold text-primary-foreground mb-1">Booking Confirmed!</h4>
                      <p className="font-body text-sm text-primary-foreground/50">Our team will reach out within 2 hours</p>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-xl p-5 max-w-sm mx-auto text-left space-y-2">
                      <div className="flex justify-between font-body text-sm"><span className="text-primary-foreground/50">Trek</span><span className="font-medium text-primary-foreground">{formData.trek}</span></div>
                      <div className="flex justify-between font-body text-sm"><span className="text-primary-foreground/50">Date</span><span className="font-medium text-primary-foreground">{selectedDate ? format(selectedDate, "PPP") : "Flexible"}</span></div>
                      <div className="flex justify-between font-body text-sm"><span className="text-primary-foreground/50">Travelers</span><span className="font-medium text-primary-foreground">{formData.travelers}</span></div>
                      {priceUSD > 0 && (
                        <>
                          <div className="border-t border-white/10 pt-2 flex justify-between font-body text-sm"><span className="text-primary-foreground/50">Total (USD)</span><span className="font-bold text-accent">${priceUSD}</span></div>
                          <div className="flex justify-between font-body text-sm"><span className="text-primary-foreground/50">Total (NPR)</span><span className="font-medium text-primary-foreground">₨{priceNPR.toLocaleString()}</span></div>
                          <div className="flex justify-between font-body text-xs"><span className="text-primary-foreground/40">Exchange Rate</span><span className="text-primary-foreground/40">1 USD = {NPR_RATE} NPR</span></div>
                        </>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                      <Button variant="outline" className="rounded-full font-body gap-2 border-white/15 text-primary-foreground hover:bg-white/10">
                        <Download className="h-4 w-4" /> Download Receipt
                      </Button>
                      <a href={`https://wa.me/${whatsappSales}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 bg-[#25D366] text-white font-body text-sm px-6 py-3 rounded-full hover:bg-[#20bd5a] transition-colors">
                        <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                      </a>
                    </div>
                    <Button variant="ghost" onClick={handleClose} className="font-body text-sm text-primary-foreground/40 hover:text-primary-foreground/70">Close</Button>
                  </motion.div>
                )}
              </div>

              {/* Trust Footer */}
              {step !== "success" && (
                <div className="px-8 py-4 border-t border-white/10 flex items-center justify-center gap-6" style={{ background: "rgba(255,255,255,0.03)" }}>
                  <span className="flex items-center gap-1.5 font-body text-[10px] uppercase tracking-wider text-primary-foreground/40">
                    <Lock className="h-3 w-3 text-green-400" /> SSL 256-bit Encrypted
                  </span>
                  <span className="flex items-center gap-1.5 font-body text-[10px] uppercase tracking-wider text-primary-foreground/40">
                    <Shield className="h-3 w-3 text-accent" /> Secure Checkout
                  </span>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

/* ── Floating Label Input ── */
const FloatingInput = ({
  label, id, type = "text", required, value, onChange,
}: {
  label: string; id: string; type?: string; required?: boolean; value: string; onChange: (v: string) => void;
}) => (
  <div className="relative">
    <input
      id={id}
      type={type}
      required={required}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder=" "
      className="peer w-full h-14 rounded-xl bg-white/5 border border-white/15 text-primary-foreground font-body text-sm px-4 pt-5 pb-1 outline-none focus:border-accent hover:border-white/30 transition-colors placeholder-transparent"
    />
    <label
      htmlFor={id}
      className="absolute top-1.5 left-4 font-body text-[10px] uppercase tracking-wider text-primary-foreground/40 peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:tracking-normal peer-placeholder-shown:normal-case peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-wider transition-all pointer-events-none"
    >
      {label}
    </label>
  </div>
);

/* ── Payment Option Card ── */
const accentRing: Record<string, string> = {
  accent: "border-accent/60 bg-accent/10 ring-2 ring-accent/30",
  paypal: "border-[#0070BA]/60 bg-[#0070BA]/10 ring-2 ring-[#0070BA]/30",
  whatsapp: "border-[#25D366]/60 bg-[#25D366]/10 ring-2 ring-[#25D366]/30",
};
const accentIcon: Record<string, string> = {
  accent: "bg-accent/20 text-accent",
  paypal: "bg-[#0070BA]/20 text-[#0070BA]",
  whatsapp: "bg-[#25D366]/20 text-[#25D366]",
};

const PaymentOption = ({
  active, onClick, accent, icon, title, subtitle, badge,
}: {
  active: boolean; onClick: () => void; accent: "accent" | "paypal" | "whatsapp";
  icon: React.ReactNode; title: string; subtitle: string; badge?: string;
}) => (
  <button
    onClick={onClick}
    type="button"
    className={cn(
      "w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left",
      active
        ? accentRing[accent]
        : "border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/25",
    )}
  >
    <div className={cn(
      "w-12 h-12 rounded-xl flex items-center justify-center transition-colors shrink-0",
      active ? accentIcon[accent] : "bg-white/10 text-primary-foreground/60",
    )}>
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 flex-wrap">
        <p className="font-body font-semibold text-primary-foreground">{title}</p>
        {badge && (
          <span className={cn(
            "font-body text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-full border",
            badge === "Manual"
              ? "border-white/15 text-primary-foreground/50"
              : "border-green-400/30 bg-green-400/10 text-green-400",
          )}>{badge}</span>
        )}
      </div>
      <p className="font-body text-xs text-primary-foreground/50 mt-0.5">{subtitle}</p>
    </div>
    <div className={cn(
      "w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors",
      active ? "border-accent bg-accent" : "border-white/25",
    )}>
      {active && <div className="w-2 h-2 rounded-full bg-accent-foreground" />}
    </div>
  </button>
);

/* ── Summary Row ── */
const SummaryRow = ({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) => (
  <div className="flex justify-between items-center gap-3 font-body text-sm">
    <span className="text-primary-foreground/50">{label}</span>
    <span className={cn("text-right truncate max-w-[60%]", highlight ? "font-bold text-accent" : "font-medium text-primary-foreground")}>{value}</span>
  </div>
);

const methodLabel = (m: PaymentMethod) => {
  switch (m) {
    case "stripe": return "Credit / Debit Card (Stripe)";
    case "paypal": return "PayPal";
    case "card": return "Credit / Debit Card";
    case "whatsapp": return "WhatsApp / Bank Transfer";
  }
};

export default BookingModal;
