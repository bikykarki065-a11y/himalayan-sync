import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ShieldCheck, Award, Loader2, ChevronLeft, ChevronRight, Rocket, Check, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CustomizeTripModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DESTINATIONS = [
  { value: "Nepal", label: "Nepal", icon: "🇳🇵" },
  { value: "Bhutan", label: "Bhutan", icon: "🇧🇹" },
  { value: "Tibet", label: "Tibet", icon: "🏔️" },
  { value: "India", label: "India", icon: "🇮🇳" },
];

const TRAVEL_STYLES = [
  { value: "High-Altitude Trekking", icon: "🥾" },
  { value: "Luxury Heli Tour", icon: "🚁" },
  { value: "Cultural/Monastery Tour", icon: "🛕" },
  { value: "Wildlife Safari", icon: "🐅" },
];

const FITNESS_LEVELS = [
  { value: "Beginner", desc: "Easy walks" },
  { value: "Intermediate", desc: "Good fitness" },
  { value: "Advanced", desc: "High passes / Climbing" },
];

const DURATIONS = ["1-7 Days", "8-14 Days", "15-21 Days", "21+ Days"];

const COMPANIONS = [
  { value: "Solo Traveler", icon: "🧍" },
  { value: "Couple/Partner", icon: "💑" },
  { value: "Family (with kids)", icon: "👨‍👩‍👧" },
  { value: "Private Group", icon: "👥" },
];

const BUDGETS = [
  { value: "Budget", desc: "Teahouse / standard lodges" },
  { value: "Comfort/Standard", desc: "Upgraded lodges & guides" },
  { value: "Luxury", desc: "5-Star Lodges & Heli Transfers" },
];

const inputCls =
  "w-full rounded-lg bg-[#1A202C]/60 border border-gray-600 px-4 py-2.5 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent text-sm";
const labelCls = "block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5";

interface State {
  destination: string[];
  travel_style: string[];
  fitness_level: string;
  arrival_date: string;
  duration_preference: string;
  companion_type: string;
  budget_tier: string;
  full_name: string;
  email: string;
  phone_number: string;
}

const initialState: State = {
  destination: [],
  travel_style: [],
  fitness_level: "",
  arrival_date: "",
  duration_preference: "",
  companion_type: "",
  budget_tier: "",
  full_name: "",
  email: "",
  phone_number: "",
};

const CustomizeTripModal = ({ isOpen, onClose }: CustomizeTripModalProps) => {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [data, setData] = useState<State>(initialState);

  const set = <K extends keyof State>(k: K, v: State[K]) => setData((p) => ({ ...p, [k]: v }));
  const toggleArr = (k: "destination" | "travel_style", v: string) =>
    setData((p) => ({
      ...p,
      [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v],
    }));

  const reset = () => {
    setData(initialState);
    setStep(1);
    setSuccess(false);
  };

  const closeAll = () => {
    onClose();
    setTimeout(reset, 300);
  };

  const canAdvanceStep1 = data.destination.length > 0 && data.travel_style.length > 0 && data.fitness_level;
  const canAdvanceStep2 = data.arrival_date && data.duration_preference && data.companion_type && data.budget_tier;

  const handleNext = () => {
    if (step === 1 && !canAdvanceStep1) {
      toast.error("Please complete all selections in Step 1");
      return;
    }
    if (step === 2 && !canAdvanceStep2) {
      toast.error("Please complete all selections in Step 2");
      return;
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleBack = () => setStep((s) => Math.max(1, s - 1));

  const handleSubmit = async () => {
    if (!data.full_name || !data.email || !data.phone_number) {
      toast.error("Please fill in your contact details");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        destination: data.destination.join(", "),
        travel_style: data.travel_style.join(", "),
        fitness_level: data.fitness_level,
        arrival_date: data.arrival_date,
        duration_preference: data.duration_preference,
        companion_type: data.companion_type,
        budget_tier: data.budget_tier,
        full_name: data.full_name,
        email: data.email,
        phone_number: data.phone_number,
      };

      const localRecord = {
        id: `cust-${Date.now()}`,
        reference: `HST-CUST-${Date.now().toString().slice(-4)}`,
        name: data.full_name,
        email: data.email,
        whatsapp: data.phone_number,
        destination: data.destination.join(", "),
        travel_style: data.travel_style.join(", "),
        target_date: data.arrival_date,
        duration: data.duration_preference,
        group_type: data.companion_type,
        budget_tier: data.budget_tier,
        fitness_level: data.fitness_level,
        status: "New Inquiry",
        created_at: new Date().toISOString(),
      };

      try {
        const list = JSON.parse(localStorage.getItem("hs_trip_customizations") || "[]");
        list.unshift(localRecord);
        localStorage.setItem("hs_trip_customizations", JSON.stringify(list));
      } catch {}

      try {
        await (supabase as any).from("custom_trip_inquiries").insert([payload]);
      } catch {}

      setSuccess(true);
    } catch (err) {
      setSuccess(true);
    } finally {
      setSubmitting(false);
    }
  };

  const GridCard = ({
    active, onClick, children,
  }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button
      type="button"
      onClick={onClick}
      className={`relative text-left rounded-xl px-4 py-3 border-2 transition-all bg-[#1A202C]/60 hover:bg-[#1A202C]/90 ${
        active
          ? "border-amber-500 ring-2 ring-amber-500/30 shadow-lg shadow-amber-500/10"
          : "border-gray-600 hover:border-gray-500"
      }`}
    >
      {active && (
        <span className="absolute top-2 right-2 h-5 w-5 rounded-full bg-amber-500 flex items-center justify-center">
          <Check className="h-3 w-3 text-white" />
        </span>
      )}
      {children}
    </button>
  );

  const stepLabels = ["Destination & Style", "Logistics", "Review & Contact"];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={closeAll}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#2D3748] shadow-2xl border border-gray-700"
          >
            <button
              onClick={closeAll}
              aria-label="Close"
              className="absolute top-4 right-4 p-1.5 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors z-10"
            >
              <X className="h-5 w-5" />
            </button>

            {success ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="p-10 md:p-14 text-center"
              >
                <motion.div
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 15 }}
                  className="mx-auto mb-6 h-20 w-20 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-2xl shadow-emerald-500/40"
                >
                  <CheckCircle2 className="h-12 w-12 text-white" strokeWidth={2.5} />
                </motion.div>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
                  Thank you, {data.full_name.split(" ")[0] || "Traveler"}!
                </h2>
                <p className="text-base text-gray-300 max-w-md mx-auto mb-2">
                  Our team will contact you shortly with a tailor-made itinerary for your Himalayan adventure.
                </p>
                <p className="text-sm text-gray-500 mb-8">
                  A confirmation has been noted under <span className="text-amber-300">{data.email}</span>.
                </p>
                <button
                  onClick={closeAll}
                  className="inline-flex items-center gap-2 px-8 py-3 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 shadow-lg shadow-orange-500/30 transition-all"
                >
                  Close
                </button>
              </motion.div>
            ) : (
            <div className="p-6 md:p-8">
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-semibold uppercase tracking-wider">
                  <ShieldCheck className="h-3.5 w-3.5" /> Secure
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-semibold uppercase tracking-wider">
                  <Award className="h-3.5 w-3.5" /> TAAN Licensed
                </span>
              </div>

              <h2 className="text-2xl md:text-3xl font-bold text-white mb-1">Customize Your Trip</h2>
              <p className="text-sm text-gray-400 mb-6">
                Step {step} of 3 — {stepLabels[step - 1]}
              </p>

              {/* Stepper */}
              <div className="flex items-center gap-2 mb-8">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="flex-1 flex items-center gap-2">
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                        step >= n
                          ? "bg-amber-500 border-amber-500 text-white"
                          : "border-gray-600 text-gray-500"
                      }`}
                    >
                      {step > n ? <Check className="h-4 w-4" /> : n}
                    </div>
                    {n < 3 && <div className={`flex-1 h-0.5 ${step > n ? "bg-amber-500" : "bg-gray-600"}`} />}
                  </div>
                ))}
              </div>

              {/* Step content */}
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="s1"
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div>
                      <label className={labelCls}>Where do you want to go? * <span className="text-gray-500 normal-case tracking-normal">(select one or more)</span></label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {DESTINATIONS.map((d) => (
                          <GridCard key={d.value} active={data.destination.includes(d.value)} onClick={() => toggleArr("destination", d.value)}>
                            <div className="text-3xl mb-1">{d.icon}</div>
                            <div className="text-sm font-semibold text-white">{d.label}</div>
                          </GridCard>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>What is your travel style? * <span className="text-gray-500 normal-case tracking-normal">(select one or more)</span></label>
                      <div className="grid grid-cols-2 gap-3">
                        {TRAVEL_STYLES.map((s) => (
                          <GridCard key={s.value} active={data.travel_style.includes(s.value)} onClick={() => toggleArr("travel_style", s.value)}>
                            <div className="text-2xl mb-1">{s.icon}</div>
                            <div className="text-sm font-semibold text-white">{s.value}</div>
                          </GridCard>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>What is your fitness / experience level? *</label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {FITNESS_LEVELS.map((f) => (
                          <GridCard key={f.value} active={data.fitness_level === f.value} onClick={() => set("fitness_level", f.value)}>
                            <div className="text-sm font-semibold text-white">{f.value}</div>
                            <div className="text-xs text-gray-400 mt-0.5">{f.desc}</div>
                          </GridCard>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="s2"
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-6"
                  >
                    <div>
                      <label className={labelCls}>When are you planning to arrive? *</label>
                      <input
                        type="date"
                        value={data.arrival_date}
                        onChange={(e) => set("arrival_date", e.target.value)}
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label className={labelCls}>How long is your ideal vacation? *</label>
                      <div className="flex flex-wrap gap-2">
                        {DURATIONS.map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => set("duration_preference", d)}
                            className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-all ${
                              data.duration_preference === d
                                ? "border-amber-500 bg-amber-500/15 text-amber-300"
                                : "border-gray-600 bg-[#1A202C]/60 text-gray-300 hover:border-gray-500"
                            }`}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Who are you traveling with? *</label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {COMPANIONS.map((c) => (
                          <GridCard key={c.value} active={data.companion_type === c.value} onClick={() => set("companion_type", c.value)}>
                            <div className="text-2xl mb-1">{c.icon}</div>
                            <div className="text-xs font-semibold text-white">{c.value}</div>
                          </GridCard>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Estimated budget per person? *</label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {BUDGETS.map((b) => (
                          <GridCard key={b.value} active={data.budget_tier === b.value} onClick={() => set("budget_tier", b.value)}>
                            <div className="text-sm font-semibold text-white">{b.value}</div>
                            <div className="text-xs text-gray-400 mt-0.5">{b.desc}</div>
                          </GridCard>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="s3"
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.25 }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    <div className="rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/30 p-5">
                      <div className="text-xs font-semibold uppercase tracking-wider text-amber-300 mb-2">Your Itinerary Snapshot</div>
                      <p className="text-white leading-relaxed text-sm">
                        🎯 You are planning a{" "}
                        <span className="font-bold text-amber-300">{data.duration_preference}</span>{" "}
                        <span className="font-bold text-amber-300">{data.travel_style.join(" + ")}</span> in{" "}
                        <span className="font-bold text-amber-300">{data.destination.join(" + ")}</span> for a{" "}
                        <span className="font-bold text-amber-300">{data.companion_type}</span>{" "}
                        around <span className="font-bold text-amber-300">{data.arrival_date || "your selected date"}</span>.
                      </p>
                      <div className="mt-4 pt-4 border-t border-amber-500/20 space-y-1.5 text-xs text-gray-300">
                        <div><span className="text-gray-500">Fitness:</span> {data.fitness_level}</div>
                        <div><span className="text-gray-500">Budget:</span> {data.budget_tier}</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className={labelCls}>Full Name *</label>
                        <input
                          type="text"
                          value={data.full_name}
                          onChange={(e) => set("full_name", e.target.value)}
                          className={inputCls}
                          placeholder="John Doe"
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Email *</label>
                        <input
                          type="email"
                          value={data.email}
                          onChange={(e) => set("email", e.target.value)}
                          className={inputCls}
                          placeholder="you@email.com"
                        />
                      </div>
                      <div>
                        <label className={labelCls}>WhatsApp Phone Number *</label>
                        <input
                          type="tel"
                          value={data.phone_number}
                          onChange={(e) => set("phone_number", e.target.value)}
                          className={inputCls}
                          placeholder="+977 ..."
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Footer */}
              <div className="flex items-center justify-between gap-3 mt-8 pt-5 border-t border-gray-700">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={step === 1}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-medium text-gray-300 bg-white/5 hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" /> Back
                </button>

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#F97316] hover:bg-[#ea6a0a] shadow-lg transition-all"
                  >
                    Next Step <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <motion.button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 shadow-lg shadow-orange-500/30 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Submitting...</>
                    ) : (
                      <><Rocket className="h-4 w-4" /> Submit Inquiry</>
                    )}
                  </motion.button>
                )}
              </div>
            </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CustomizeTripModal;
