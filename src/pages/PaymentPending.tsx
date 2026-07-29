import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail, Clock, MessageCircle, ArrowLeft, Building2, Copy, CheckCircle2,
  ShieldCheck, FileUp, Loader2, ChevronRight, XCircle, PartyPopper, RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useConfigMap } from "@/hooks/useSiteConfig";
import { supabase } from "@/integrations/supabase/client";
import heroBg from "@/assets/hero-mountains.jpg";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import ReceiptUploadModal from "@/components/booking/ReceiptUploadModal";

interface PendingState {
  customerName?: string;
  customerEmail?: string;
  trekName?: string;
  trekSlug?: string;
  bookingId?: string;
  priceUSD?: number;
  priceNPR?: number;
}

const PaymentPending = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as PendingState) || {};
  const { config } = useConfigMap();

  const salesPhone = config["contact_primary_phone"] || "9808775138";
  const bankName = config["bank_name"] || "Nepal Investment Mega Bank";
  const accountName = config["bank_account_name"] || "Himalayan Sync Treks Pvt. Ltd.";
  const accountNumber = config["bank_account_number"] || "—";
  const swiftCode = config["bank_swift_code"] || "—";
  const branch = config["bank_branch"] || "Thamel, Kathmandu";

  const wizardLink = state.trekSlug ? `/book/${state.trekSlug}` : "/treks";

  // Live status from DB — initial fetch + realtime subscription
  const [liveStatus, setLiveStatus] = useState<string>("pending");
  const [hasReceipt, setHasReceipt] = useState(false);
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [reuploadOpen, setReuploadOpen] = useState(false);

  const fetchStatus = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!state.bookingId) return;
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("id", state.bookingId)
        .maybeSingle();
      if (error) {
        if (!opts?.silent) toast.error("Couldn't refresh status. Please try again.");
        return;
      }
      if (!data) return;
      const row = data as unknown as { status: string; receipt_url: string | null; rejection_reason: string | null };
      setLiveStatus(row.status);
      setHasReceipt(!!row.receipt_url);
      setRejectionReason(row.rejection_reason);
      if (row.status === "paid") {
        toast.success("Payment approved! Redirecting…");
        setTimeout(() => navigate("/booking-success", { state }), 1800);
      }
    },
    [state, navigate]
  );

  const handleManualRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    await fetchStatus();
    if (liveStatus !== "paid") toast.success("Status refreshed");
    setTimeout(() => setRefreshing(false), 400);
  };

  useEffect(() => {
    if (!state.bookingId) return;
    fetchStatus({ silent: true });
    const channel = supabase
      .channel(`booking-${state.bookingId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "bookings", filter: `id=eq.${state.bookingId}` },
        () => fetchStatus({ silent: true })
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [state.bookingId, fetchStatus]);

  // Build a WhatsApp message tailored to the live status
  const shortRef = state.bookingId ? state.bookingId.slice(0, 8).toUpperCase() : null;
  const statusLabelMap: Record<string, string> = {
    pending: "Awaiting receipt upload",
    awaiting_review: "Receipt uploaded, awaiting admin review",
    rejected: "Receipt rejected — needs re-upload",
    paid: "Payment approved",
  };
  const statusLabel = statusLabelMap[liveStatus] || "Pending";
  const wizardAbsolute = typeof window !== "undefined" ? `${window.location.origin}${wizardLink}` : wizardLink;

  const whatsappLines = [
    `Hi! I'm ${state.customerName || "a traveler"} and I'd like an update on my booking.`,
    state.trekName ? `• Trek: ${state.trekName}` : null,
    shortRef ? `• Booking ref: ${shortRef}` : null,
    `• Current status: ${statusLabel}`,
    state.priceUSD ? `• Total: $${state.priceUSD} USD${state.priceNPR ? ` (NPR ${state.priceNPR.toLocaleString()})` : ""}` : null,
    `• Booking link: ${wizardAbsolute}`,
    liveStatus === "rejected"
      ? "I'd like to share a new receipt — could you confirm what to fix?"
      : liveStatus === "awaiting_review"
        ? "Could you let me know once it's reviewed? Thank you!"
        : "I'd like to share my transfer receipt.",
  ].filter(Boolean);
  const whatsapp = `https://wa.me/977${salesPhone}?text=${encodeURIComponent(whatsappLines.join("\n"))}`;

  const [copied, setCopied] = useState<string | null>(null);
  const copy = (label: string, value: string) => {
    if (!value || value === "—") return;
    navigator.clipboard.writeText(value);
    setCopied(label);
    toast.success(`${label} copied`);
    setTimeout(() => setCopied(null), 1500);
  };

  // Status-driven banner config
  const bannerMap = {
    pending: { tone: "amber" as const, icon: Loader2, label: "Awaiting your receipt", spin: true },
    awaiting_review: { tone: "amber" as const, icon: Loader2, label: "Awaiting admin approval", spin: true },
    paid: { tone: "green" as const, icon: CheckCircle2, label: "Payment approved", spin: false },
    rejected: { tone: "red" as const, icon: XCircle, label: "Receipt could not be verified", spin: false },
  };
  const banner = bannerMap[liveStatus as keyof typeof bannerMap] || bannerMap.pending;
  const bannerTones = {
    amber: "border-amber-400/40 bg-amber-400/10 text-amber-400",
    green: "border-green-400/40 bg-green-400/10 text-green-400",
    red: "border-red-400/40 bg-red-400/10 text-red-400",
  };

  const steps = [
    {
      icon: Building2,
      title: "Make the bank transfer",
      desc: "Use the account details below. Reference your booking ID in the transfer note.",
      done: true,
      pending: false,
      failed: false,
    },
    {
      icon: FileUp,
      title: "Send your receipt",
      desc: "Share the transfer receipt via WhatsApp or email so we can match your payment.",
      done: hasReceipt || liveStatus === "awaiting_review" || liveStatus === "paid",
      pending: liveStatus === "pending" && !hasReceipt,
      failed: false,
    },
    {
      icon: ShieldCheck,
      title: "Admin verification",
      desc: rejectionReason && liveStatus === "rejected"
        ? `Rejected: ${rejectionReason}`
        : "Our team reviews and approves your payment, usually within a few business hours.",
      done: liveStatus === "paid",
      pending: liveStatus === "awaiting_review",
      failed: liveStatus === "rejected",
    },
    {
      icon: liveStatus === "paid" ? PartyPopper : CheckCircle2,
      title: "Booking confirmed",
      desc: "You'll receive a confirmation email and full access to your trek dashboard.",
      done: liveStatus === "paid",
      pending: false,
      failed: false,
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      <img
        src={heroBg}
        alt=""
        loading="eager"
        className="absolute inset-0 w-full h-full object-cover scale-105"
      />
      <div className="absolute inset-0 bg-foreground/85 backdrop-blur-2xl" />

      <div className="relative z-10 container mx-auto px-6 py-16 lg:py-20 max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-body text-sm text-primary-foreground/60 hover:text-primary-foreground transition-colors mb-10"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Status banner — driven by live DB status */}
          <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border mb-6 ${bannerTones[banner.tone]}`}>
            <banner.icon className={`h-3.5 w-3.5 ${banner.spin ? "animate-spin" : ""}`} />
            <span className="font-body text-xs uppercase tracking-[0.25em]">
              {banner.label}
            </span>
          </div>

          <h1 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-3 leading-tight">
            {liveStatus === "paid"
              ? (state.customerName ? `You're confirmed, ${state.customerName}!` : "You're confirmed!")
              : liveStatus === "rejected"
                ? (state.customerName ? `${state.customerName}, action needed.` : "Action needed.")
                : (state.customerName ? `Almost there, ${state.customerName}.` : "Almost there.")}
          </h1>
          <p className="font-body text-base text-primary-foreground/70 leading-relaxed mb-2">
            {liveStatus === "paid" ? (
              <>Your booking{state.trekName ? ` for ${state.trekName}` : ""} has been
                <span className="text-green-400"> approved</span>. Redirecting you to your confirmation…
              </>
            ) : liveStatus === "rejected" ? (
              <>We couldn't verify the receipt for your booking{state.trekName ? ` (${state.trekName})` : ""}.
                Please re-upload a clearer one or contact us on WhatsApp.
              </>
            ) : (
              <>Your booking{state.trekName ? ` for ${state.trekName}` : ""} has been initiated and is currently
                <span className="text-amber-400">
                  {liveStatus === "awaiting_review" ? " pending admin review" : " awaiting your receipt"}
                </span>.
              </>
            )}
          </p>
          {state.customerEmail && liveStatus !== "paid" && (
            <p className="font-body text-sm text-primary-foreground/55 mb-8">
              We've also sent a copy of these instructions to <span className="text-primary-foreground/80">{state.customerEmail}</span>.
            </p>
          )}

          {liveStatus === "rejected" && rejectionReason && (
            <div className="rounded-xl border border-red-400/30 bg-red-400/10 p-4 mb-8">
              <p className="font-body text-xs uppercase tracking-wider text-red-400 mb-1">Admin note</p>
              <p className="font-body text-sm text-primary-foreground/85">{rejectionReason}</p>
            </div>
          )}

          {/* Booking summary chips */}
          {(state.bookingId || state.priceUSD) && (
            <div className="flex flex-wrap gap-2 mb-8">
              {state.bookingId && (
                <span className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 font-mono text-xs text-primary-foreground/80">
                  Ref: {state.bookingId.slice(0, 8).toUpperCase()}
                </span>
              )}
              {state.priceUSD ? (
                <span className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 font-body text-xs text-primary-foreground/80">
                  ${state.priceUSD} USD{state.priceNPR ? ` · NPR ${state.priceNPR.toLocaleString()}` : ""}
                </span>
              ) : null}
            </div>
          )}

          {/* Bank transfer details */}
          <div
            className="rounded-2xl border border-white/15 p-6 mb-8"
            style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(40px)" }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="h-4 w-4 text-accent" />
              <h2 className="font-display text-sm uppercase tracking-[0.25em] text-accent">Transfer Details</h2>
            </div>
            <dl className="divide-y divide-white/10">
              {[
                { label: "Bank Name", value: bankName },
                { label: "Account Name", value: accountName },
                { label: "Account Number", value: accountNumber },
                { label: "SWIFT / BIC", value: swiftCode },
                { label: "Branch", value: branch },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between gap-4 py-3">
                  <dt className="font-body text-xs uppercase tracking-wider text-primary-foreground/50 shrink-0">{label}</dt>
                  <dd className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-sm text-primary-foreground truncate">{value}</span>
                    {value && value !== "—" && (
                      <button
                        onClick={() => copy(label, value)}
                        className="shrink-0 p-1.5 rounded-md hover:bg-white/10 text-primary-foreground/50 hover:text-accent transition-colors"
                        aria-label={`Copy ${label}`}
                      >
                        {copied === label ? <CheckCircle2 className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            {state.bookingId && (
              <p className="mt-4 text-xs font-body text-primary-foreground/55 leading-relaxed">
                💡 Add <span className="font-mono text-accent">{state.bookingId.slice(0, 8).toUpperCase()}</span> to the transfer note so we can match your payment instantly.
              </p>
            )}
          </div>

          {/* Next steps timeline */}
          <div
            className="rounded-2xl border border-white/15 p-6 mb-8"
            style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(40px)" }}
          >
            <h2 className="font-display text-sm uppercase tracking-[0.25em] text-accent mb-5">What happens next</h2>
            <ol className="space-y-5">
              {steps.map(({ icon: Icon, title, desc, done, pending, failed }, i) => (
                <li key={title} className="flex gap-4 relative">
                  {i < steps.length - 1 && (
                    <span className="absolute left-[15px] top-9 w-px h-full bg-gradient-to-b from-white/15 to-transparent" />
                  )}
                  <div className="shrink-0">
                    <div
                      className={
                        failed
                          ? "w-8 h-8 rounded-full bg-red-400/20 border-2 border-red-400 flex items-center justify-center"
                          : done
                            ? "w-8 h-8 rounded-full bg-accent flex items-center justify-center"
                            : pending
                              ? "w-8 h-8 rounded-full bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center"
                              : "w-8 h-8 rounded-full bg-white/5 border border-white/15 flex items-center justify-center"
                      }
                    >
                      {failed ? (
                        <XCircle className="h-4 w-4 text-red-400" />
                      ) : done ? (
                        <CheckCircle2 className="h-4 w-4 text-accent-foreground" />
                      ) : pending ? (
                        <Loader2 className="h-3.5 w-3.5 text-amber-400 animate-spin" />
                      ) : (
                        <Icon className="h-3.5 w-3.5 text-primary-foreground/40" />
                      )}
                    </div>
                  </div>
                  <div className="flex-1 pb-1">
                    <p className={`font-display font-semibold text-sm ${failed ? "text-red-400" : done || pending ? "text-primary-foreground" : "text-primary-foreground/50"}`}>
                      {title}
                    </p>
                    <p className="font-body text-xs text-primary-foreground/55 mt-1 leading-relaxed">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Re-upload receipt section — only when there's an actionable booking */}
          {state.bookingId && liveStatus !== "paid" && (
            <div
              className="rounded-2xl border border-white/15 p-6 mb-8"
              style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(40px)" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <FileUp className="h-4 w-4 text-accent" />
                <h2 className="font-display text-sm uppercase tracking-[0.25em] text-accent">
                  {liveStatus === "rejected" ? "Re-upload your receipt" : hasReceipt ? "Need to replace your receipt?" : "Upload your receipt"}
                </h2>
              </div>
              <p className="font-body text-sm text-primary-foreground/65 leading-relaxed mb-4">
                {liveStatus === "rejected"
                  ? "Send a clearer photo or PDF of your bank transfer slip. It uploads securely and goes straight to our review queue."
                  : hasReceipt
                    ? "You can submit a different receipt at any time before approval — the latest one always replaces the previous."
                    : "Once your transfer is done, drop the receipt here. We'll match it to your booking and confirm within a few business hours."}
              </p>
              <Button
                onClick={() => setReuploadOpen(true)}
                className={
                  liveStatus === "rejected"
                    ? "w-full h-12 rounded-xl bg-red-500 text-white hover:bg-red-600 gap-2 font-body"
                    : "w-full h-12 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 gap-2 font-body"
                }
              >
                <FileUp className="h-4 w-4" />
                {liveStatus === "rejected" ? "Upload a new receipt" : hasReceipt ? "Replace receipt" : "Upload receipt now"}
              </Button>
              <p className="font-body text-[11px] text-primary-foreground/45 mt-3 text-center">
                JPG, PNG, WEBP or PDF · max 8MB · stored securely
              </p>
            </div>
          )}

          {/* CTAs — adapt to live status */}
          <div className="space-y-3">
            {liveStatus === "paid" ? (
              <Link to="/booking-success" state={state} className="block">
                <Button className="w-full h-14 bg-green-500 text-background hover:bg-green-600 rounded-2xl gap-3 font-body">
                  <PartyPopper className="h-5 w-5" /> See booking confirmation
                </Button>
              </Link>
            ) : (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="block">
                <Button className="w-full h-14 bg-accent text-accent-foreground hover:bg-accent/90 rounded-2xl gap-3 font-body">
                  <MessageCircle className="h-5 w-5" />
                  {liveStatus === "rejected" ? "Contact us on WhatsApp" : "Send receipt via WhatsApp"}
                </Button>
              </a>
            )}

            {state.bookingId && (
              <Button
                onClick={handleManualRefresh}
                disabled={refreshing}
                variant="outline"
                className="w-full h-14 rounded-2xl bg-transparent border-white/20 text-primary-foreground hover:bg-white/10 hover:text-primary-foreground gap-2 font-body"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
                {refreshing ? "Refreshing…" : "Refresh status"}
              </Button>
            )}

            <Link to={wizardLink} className="block">
              <Button
                variant="ghost"
                className="w-full h-12 rounded-2xl text-primary-foreground/70 hover:bg-white/5 hover:text-primary-foreground gap-2 font-body"
              >
                <ChevronRight className="h-4 w-4" />
                {state.trekSlug ? "Edit booking details" : "Browse other treks"}
              </Button>
            </Link>
          </div>

          {/* Re-upload modal */}
          {state.bookingId && (
            <ReceiptUploadModal
              open={reuploadOpen}
              onClose={() => setReuploadOpen(false)}
              bookingId={state.bookingId}
              customerEmail={state.customerEmail || ""}
              onUploaded={() => {
                setReuploadOpen(false);
                fetchStatus({ silent: true });
              }}
            />
          )}

          <div className="mt-8 flex items-start gap-3 rounded-xl bg-white/5 border border-white/10 p-4">
            <Mail className="h-4 w-4 text-accent shrink-0 mt-0.5" />
            <p className="font-body text-xs text-primary-foreground/60 leading-relaxed">
              You'll get an email the moment our team approves your payment. No further action is needed after the receipt is shared.
              For urgent questions, reach us on WhatsApp at <span className="text-primary-foreground/85">+977 {salesPhone}</span>.
            </p>
          </div>

          <p className="text-center font-body text-[11px] uppercase tracking-widest text-primary-foreground/35 mt-8">
            <Clock className="inline h-3 w-3 mr-1.5 -mt-0.5" />
            Approvals typically within a few business hours
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default PaymentPending;
