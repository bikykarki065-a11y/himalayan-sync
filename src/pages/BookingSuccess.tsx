import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircle2, Circle, Loader2, Mountain, MessageCircle,
  ClipboardList, HeartPulse, FileUp, ArrowLeft, Award, User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useConfigMap } from "@/hooks/useSiteConfig";
import { supabase } from "@/integrations/supabase/client";
import heroBg from "@/assets/hero-mountains.jpg";
import { ContentModal, UploadModal, ChecklistModal, RESOURCE_DEFAULTS } from "@/components/booking/ResourceModals";

interface Guide {
  full_name: string;
  post: string;
  bio: string;
  experience: string;
  profile_image_url: string | null;
  phone: string | null;
}

interface SuccessState {
  bookingId?: string;
  customerName?: string;
  customerEmail?: string;
  trekName?: string;
  priceUSD?: number;
  priceNPR?: number;
  travelDate?: string;
  paymentMethod?: string;
}

type StatusKey = "pending" | "processing" | "paid" | "prep" | "permits" | "ready";

const STATUS_RANK: Record<StatusKey, number> = {
  pending: 0,
  processing: 0,
  paid: 1,
  prep: 2,
  permits: 3,
  ready: 4,
};

const timelineSteps = [
  { key: "paid", title: "Payment Verified", desc: "Your booking is locked in. A receipt is on its way." },
  { key: "prep", title: "Expedition Prep", desc: "Our team is reviewing guide assignments & equipment." },
  { key: "permits", title: "Permit Logistics", desc: "TAAN permits and national park clearance underway." },
  { key: "ready", title: "The Trailhead", desc: "Final briefing & departure to the Himalayas." },
] as const;

const BookingSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as SuccessState) || {};
  const { config } = useConfigMap();
  const [guide, setGuide] = useState<Guide | null>(null);
  const [status, setStatus] = useState<StatusKey>("paid");
  const [verifying, setVerifying] = useState(true);
  const [openModal, setOpenModal] = useState<null | "checklist" | "fitness" | "upload">(null);

  // ── Route guard: must arrive with a bookingId from a real transaction ──
  useEffect(() => {
    const guard = async () => {
      if (!state.bookingId) {
        navigate("/treks", { replace: true });
        return;
      }
      const { data, error } = await supabase
        .from("bookings")
        .select("status")
        .eq("id", state.bookingId)
        .maybeSingle();
      if (error || !data) {
        navigate("/treks", { replace: true });
        return;
      }
      const s = (data.status as StatusKey) || "pending";
      if (STATUS_RANK[s] < STATUS_RANK.paid) {
        navigate("/payment-pending", {
          replace: true,
          state: {
            customerName: state.customerName,
            customerEmail: state.customerEmail,
            trekName: state.trekName,
          },
        });
        return;
      }
      setStatus(s);
      setVerifying(false);
    };
    guard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Realtime status updates (admin can advance prep/permits/ready) ──
  useEffect(() => {
    if (!state.bookingId) return;
    const channel = supabase
      .channel(`booking-${state.bookingId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "bookings", filter: `id=eq.${state.bookingId}` },
        (payload) => {
          const next = (payload.new as { status?: StatusKey })?.status;
          if (next) setStatus(next);
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [state.bookingId]);

  const customerName = state.customerName || "Adventurer";
  const trekName = state.trekName || "Himalayan";
  const salesPhone = config["contact_primary_phone"] || "9808775138";
  const whatsappLink = `https://wa.me/977${salesPhone}?text=${encodeURIComponent(
    `Hi! I'm ${customerName}, I just confirmed my ${trekName} booking. Ready to start planning!`
  )}`;

  // Resource content from admin site_config, with sensible defaults
  const checklistContent = config["resource_checklist_content"] || RESOURCE_DEFAULTS.checklist;
  const fitnessContent = config["resource_fitness_content"] || RESOURCE_DEFAULTS.fitness;
  const uploadInstructions = config["resource_upload_instructions"] || RESOURCE_DEFAULTS.upload;
  const checklistUrl = config["resource_checklist_url"]?.trim();
  const fitnessUrl = config["resource_fitness_url"]?.trim();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const fetchGuide = async () => {
      const { data } = await supabase
        .from("staff_profiles")
        .select("full_name, post, bio, experience, profile_image_url, phone")
        .eq("is_visible", true)
        .in("role", ["admin", "user"]);
      if (data && data.length > 0) {
        setGuide(data[Math.floor(Math.random() * data.length)] as Guide);
      }
    };
    fetchGuide();
  }, []);

  if (verifying) {
    return (
      <div className="min-h-screen bg-foreground flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-accent mx-auto mb-3" />
          <p className="font-display text-lg text-primary-foreground">Verifying your booking…</p>
        </div>
      </div>
    );
  }

  const currentRank = STATUS_RANK[status];

  const resourceCards = [
    {
      icon: ClipboardList,
      title: "Equipment Checklist",
      desc: "Boots, layers, sleeping bag rated to -15°C, headlamp, and the essentials.",
      cta: "Download List",
      onClick: () => {
        if (checklistUrl && /^https?:\/\//i.test(checklistUrl)) {
          window.open(checklistUrl, "_blank", "noopener,noreferrer");
        } else {
          setOpenModal("checklist");
        }
      },
    },
    {
      icon: HeartPulse,
      title: "Fitness & Health Guide",
      desc: "8-week conditioning plan, altitude tips, and recommended vaccinations.",
      cta: "Open Guide",
      onClick: () => {
        if (fitnessUrl && /^https?:\/\//i.test(fitnessUrl)) {
          window.open(fitnessUrl, "_blank", "noopener,noreferrer");
        } else {
          setOpenModal("fitness");
        }
      },
    },
    {
      icon: FileUp,
      title: "Document Upload",
      desc: "Upload passport scan & travel insurance for permit processing.",
      cta: "Upload Now",
      onClick: () => setOpenModal("upload"),
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ChecklistModal
        open={openModal === "checklist"}
        onClose={() => setOpenModal(null)}
        content={checklistContent}
        trekName={state.trekName}
        customerName={state.customerName}
      />
      <ContentModal
        open={openModal === "fitness"}
        onClose={() => setOpenModal(null)}
        title="Fitness & Health Guide"
        content={fitnessContent}
      />
      <UploadModal
        open={openModal === "upload"}
        onClose={() => setOpenModal(null)}
        bookingId={state.bookingId}
        customerEmail={state.customerEmail}
        instructions={uploadInstructions}
      />

      {/* Background */}
      <img
        src={heroBg}
        alt=""
        loading="eager"
        className="absolute inset-0 w-full h-full object-cover scale-105"
      />
      <div className="absolute inset-0 bg-foreground/70" style={{ backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)" }} />
      <div className="absolute inset-0 bg-gradient-to-b from-foreground/40 via-foreground/60 to-foreground/90" />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-6 py-16 lg:py-24">
        <Link to="/" className="inline-flex items-center gap-2 font-body text-sm text-primary-foreground/60 hover:text-primary-foreground transition-colors mb-10">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-4xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-accent/40 bg-accent/10 mb-6">
            <CheckCircle2 className="h-4 w-4 text-accent" />
            <span className="font-body text-xs uppercase tracking-[0.25em] text-accent">Booking Confirmed</span>
          </div>
          <h1 className="font-display text-4xl md:text-6xl font-bold text-primary-foreground leading-tight mb-4">
            Pack Your Bags, <span className="text-accent">{customerName}!</span>
          </h1>
          <p className="font-display text-xl md:text-2xl text-primary-foreground/80 leading-snug">
            Your <span className="text-accent">{trekName}</span> adventure is officially confirmed.
          </p>

          {(state.priceUSD || state.travelDate) && (
            <div className="flex flex-wrap gap-3 mt-6">
              {state.travelDate && (
                <span className="px-4 py-1.5 rounded-full bg-white/10 border border-white/15 font-body text-sm text-primary-foreground/80">
                  📅 {state.travelDate}
                </span>
              )}
              {state.priceUSD ? (
                <span className="px-4 py-1.5 rounded-full bg-white/10 border border-white/15 font-body text-sm text-primary-foreground/80">
                  💰 ${state.priceUSD} USD · NPR {state.priceNPR?.toLocaleString()}
                </span>
              ) : null}
            </div>
          )}
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-10 mt-16">
          {/* Timeline */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-2 rounded-3xl border border-white/15 p-8"
            style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)" }}
          >
            <h2 className="font-display text-2xl font-bold text-primary-foreground mb-8">Your Journey</h2>
            <div className="space-y-7">
              {timelineSteps.map((step, i) => {
                const stepRank = STATUS_RANK[step.key as StatusKey];
                const isDone = currentRank > stepRank;
                const isActive = currentRank === stepRank;
                return (
                  <div key={step.title} className="flex gap-4 relative">
                    {i < timelineSteps.length - 1 && (
                      <span className="absolute left-[15px] top-9 w-px h-full bg-gradient-to-b from-white/20 to-transparent" />
                    )}
                    <div className="flex-shrink-0 mt-0.5">
                      {isDone && (
                        <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                          <CheckCircle2 className="h-5 w-5 text-accent-foreground" />
                        </div>
                      )}
                      {isActive && (
                        <div className="w-8 h-8 rounded-full bg-accent/20 border-2 border-accent flex items-center justify-center">
                          <Loader2 className="h-4 w-4 text-accent animate-spin" />
                        </div>
                      )}
                      {!isDone && !isActive && (
                        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/15 flex items-center justify-center">
                          {i === timelineSteps.length - 1 ? (
                            <Mountain className="h-4 w-4 text-white/30" />
                          ) : (
                            <Circle className="h-3 w-3 text-white/50" />
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <p className={`font-display font-semibold ${!isDone && !isActive ? "text-primary-foreground/40" : "text-primary-foreground"}`}>
                        {step.title}
                      </p>
                      <p className="font-body text-sm text-primary-foreground/55 mt-1 leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Resources */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="lg:col-span-3 space-y-5"
          >
            <h2 className="font-display text-2xl font-bold text-primary-foreground">What's Next</h2>

            {guide && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="rounded-2xl border border-accent/30 p-6"
                style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)" }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <Award className="h-4 w-4 text-accent" />
                  <span className="font-body text-xs uppercase tracking-[0.25em] text-accent">Meet Your Guide</span>
                </div>
                <div className="flex items-start gap-5">
                  {guide.profile_image_url ? (
                    <img
                      src={guide.profile_image_url}
                      alt={guide.full_name}
                      loading="lazy"
                      className="w-20 h-20 rounded-2xl object-cover border border-white/20 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-accent/15 border border-accent/25 flex items-center justify-center flex-shrink-0">
                      <User className="h-8 w-8 text-accent" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-xl font-bold text-primary-foreground">{guide.full_name}</h3>
                    {guide.post && <p className="font-body text-sm text-accent mt-0.5">{guide.post}</p>}
                    {guide.experience && (
                      <p className="font-body text-xs text-primary-foreground/50 mt-1 uppercase tracking-wider">{guide.experience}</p>
                    )}
                    {guide.bio && (
                      <p className="font-body text-sm text-primary-foreground/70 mt-3 leading-relaxed line-clamp-3">{guide.bio}</p>
                    )}
                    {guide.phone && (
                      <a
                        href={`https://wa.me/977${guide.phone.replace(/\D/g, "").replace(/^0+/, "")}?text=${encodeURIComponent(
                          `Namaste ${guide.full_name}! I just booked a trek with Himalayan Sync and I'm excited to have you as my guide!`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full bg-accent/15 border border-accent/40 text-accent hover:bg-accent hover:text-accent-foreground transition-all font-body text-xs uppercase tracking-wider"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Message Your Guide
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
            <button
              onClick={() => setOpenModal("checklist")}
              className="w-full flex items-center justify-between gap-4 rounded-2xl border border-accent/40 bg-accent/10 px-5 py-4 hover:bg-accent/20 transition-all group"
            >
              <span className="flex items-center gap-3">
                <ClipboardList className="h-5 w-5 text-accent" />
                <span className="font-body text-sm uppercase tracking-[0.2em] text-accent">
                  Open Equipment Checklist
                </span>
              </span>
              <span className="font-body text-xs text-accent/80 group-hover:translate-x-0.5 transition-transform">
                View & Print →
              </span>
            </button>

            <div className="grid sm:grid-cols-1 gap-4">
              {resourceCards.map(({ icon: Icon, title, desc, cta, onClick }) => (
                <button
                  key={title}
                  onClick={onClick}
                  className="text-left rounded-2xl border border-white/15 p-6 transition-all hover:border-accent/40 hover:bg-white/[0.08] group"
                  style={{ background: "rgba(255,255,255,0.05)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)" }}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-accent/15 border border-accent/25 flex items-center justify-center flex-shrink-0 group-hover:bg-accent/25 transition-colors">
                      <Icon className="h-5 w-5 text-accent" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-display text-lg font-bold text-primary-foreground">{title}</h3>
                      <p className="font-body text-sm text-primary-foreground/60 mt-1 leading-relaxed">{desc}</p>
                      <span className="mt-3 inline-block font-body text-xs uppercase tracking-widest text-accent group-hover:text-accent/80 transition-colors">
                        {cta} →
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="block">
              <Button className="w-full h-16 bg-accent text-accent-foreground hover:bg-accent/90 font-body text-base rounded-2xl shadow-elevated transition-all hover:scale-[1.01] gap-3">
                <MessageCircle className="h-5 w-5" />
                Start Planning Now via WhatsApp
              </Button>
            </a>
            <p className="text-center font-body text-xs text-primary-foreground/40">
              Our team replies within minutes during Nepal business hours.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default BookingSuccess;
