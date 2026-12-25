import { useEffect, useState, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircle2, Circle, Loader2, Mountain, MessageCircle,
  ClipboardList, HeartPulse, FileUp, ArrowLeft, Award, User,
  Printer, Building2, Copy, ShieldCheck, Calendar, Users, Phone,
  Mail, Globe, FileText, Sparkles, ExternalLink, AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useConfigMap } from "@/hooks/useSiteConfig";
import { supabase } from "@/integrations/supabase/client";
import heroBg from "@/assets/hero-mountains.jpg";
import { ContentModal, UploadModal, ChecklistModal, RESOURCE_DEFAULTS } from "@/components/booking/ResourceModals";
import { NIMB_BANK_DETAILS } from "@/pages/Checkout";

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
  reference?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  country?: string;
  trekName?: string;
  travelDate?: string;
  travelers?: number | string;
  specialRequests?: string;
  priceUSD?: number;
  priceNPR?: number;
  basePrice?: number;
  subtotal?: number;
  groupDiscount?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  createdAt?: string;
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
  { key: "paid", title: "Reservation Locked & Verified", desc: "Your booking and official digital receipt are issued." },
  { key: "prep", title: "Expedition Preparation", desc: "Our logistics team assigns your certified guide, porters, and gear." },
  { key: "permits", title: "TIMS & Park Permits", desc: "National park clearances and restricted area permits submitted." },
  { key: "ready", title: "Kathmandu Trailhead Briefing", desc: "In-person briefing, gear inspection, and flight/drive to trail." },
] as const;

const BookingSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const rawState = (location.state as SuccessState) || {};
  const { config } = useConfigMap();

  // Resolve booking data from state, or fallback to latest local booking so refresh never loses the receipt
  const bookingData = useMemo<SuccessState>(() => {
    if (rawState.bookingId || rawState.customerName || rawState.trekName) {
      return rawState;
    }
    try {
      const raw = localStorage.getItem("hs_local_bookings");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const latest = parsed[0];
          return {
            bookingId: latest.id,
            reference: latest.reference,
            customerName: latest.customer_name,
            customerEmail: latest.customer_email,
            customerPhone: latest.customer_phone,
            trekName: latest.trek_name,
            travelDate: latest.travel_date,
            travelers: latest.travelers,
            specialRequests: latest.special_requests,
            priceUSD: latest.trek_price_usd,
            priceNPR: latest.trek_price_npr,
            paymentMethod: latest.payment_method,
            paymentStatus: latest.payment_status,
            createdAt: latest.created_at,
          };
        }
      }
    } catch {}
    return rawState;
  }, [rawState]);

  const [guide, setGuide] = useState<Guide | null>(null);
  const [status, setStatus] = useState<StatusKey>(
    bookingData.paymentStatus === "pending" ? "pending" : "paid"
  );
  const [verifying, setVerifying] = useState(false);
  const [openModal, setOpenModal] = useState<null | "checklist" | "fitness" | "upload">(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // If no booking data exists at all, redirect to treks
  useEffect(() => {
    if (!bookingData.customerName && !bookingData.trekName && !bookingData.bookingId) {
      const timer = setTimeout(() => {
        navigate("/treks", { replace: true });
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [bookingData, navigate]);

  // Realtime updates if bookingId exists
  useEffect(() => {
    if (!bookingData.bookingId) return;
    const channel = supabase
      .channel(`booking-${bookingData.bookingId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "bookings", filter: `id=eq.${bookingData.bookingId}` },
        (payload) => {
          const next = (payload.new as { status?: StatusKey })?.status;
          if (next) setStatus(next);
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [bookingData.bookingId]);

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

  const copy = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    toast.success(`${key} copied`);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const handlePrint = () => {
    window.print();
  };

  const customerName = bookingData.customerName || "Adventurer";
  const trekName = bookingData.trekName || "Himalayan Expedition";
  const reference = bookingData.reference || `HST-2026-${(bookingData.bookingId || "CONF").slice(0, 4).toUpperCase()}`;
  const travelDate = bookingData.travelDate || "Flexible / To Be Confirmed";
  const travelers = Number(bookingData.travelers) || 1;
  const priceUSD = bookingData.priceUSD ?? 1499;
  const priceNPR = bookingData.priceNPR ?? Math.round(priceUSD * 154.22);
  const paymentMethod = bookingData.paymentMethod || "Credit / Debit Card";
  const isBankTransfer = paymentMethod.toLowerCase().includes("bank");
  const isPaid = bookingData.paymentStatus === "paid" || (!isBankTransfer && bookingData.paymentStatus !== "pending");

  const salesPhone = config["contact_primary_phone"] || "9808775138";
  const whatsappLink = `https://wa.me/977${salesPhone}?text=${encodeURIComponent(
    `Namaste Himalayan Sync! I am ${customerName}. Here is my booking confirmation:\n- Reference: ${reference}\n- Trek: ${trekName}\n- Travel Date: ${travelDate}\n- Total: $${priceUSD} USD\nLooking forward to preparing for the expedition!`
  )}`;

  const checklistContent = config["resource_checklist_content"] || RESOURCE_DEFAULTS.checklist;
  const fitnessContent = config["resource_fitness_content"] || RESOURCE_DEFAULTS.fitness;
  const uploadInstructions = config["resource_upload_instructions"] || RESOURCE_DEFAULTS.upload;
  const checklistUrl = config["resource_checklist_url"]?.trim();
  const fitnessUrl = config["resource_fitness_url"]?.trim();

  const currentRank = STATUS_RANK[status] ?? (isPaid ? 1 : 0);

  const resourceCards = [
    {
      icon: ClipboardList,
      title: "Equipment & Packing Checklist",
      desc: "Down jackets, high-altitude boots, layers, -15°C sleeping bag, and essentials.",
      cta: "Open Checklist",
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
      title: "Fitness & Acclimatization Guide",
      desc: "Pre-trek cardio conditioning, altitude sickness (AMS) protocols, and hydration plan.",
      cta: "View Training Guide",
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
      title: "Document Upload Portal",
      desc: "Upload passport scan & travel insurance policy with helicopter evacuation coverage.",
      cta: "Upload Documents",
      onClick: () => setOpenModal("upload"),
    },
  ];

  return (
    <div className="relative min-h-screen bg-slate-900 text-slate-100 print:bg-white print:text-black">
      {/* Modals */}
      <ChecklistModal
        open={openModal === "checklist"}
        onClose={() => setOpenModal(null)}
        content={checklistContent}
        trekName={trekName}
        customerName={customerName}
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
        bookingId={bookingData.bookingId}
        customerEmail={bookingData.customerEmail}
        instructions={uploadInstructions}
      />

      {/* Decorative Background (hidden on print) */}
      <div className="print:hidden">
        <img
          src={heroBg}
          alt=""
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900/95 to-slate-950 pointer-events-none" />
      </div>

      {/* Main Container */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 max-w-6xl">
        {/* Navigation Bar (hidden on print) */}
        <div className="flex items-center justify-between gap-4 mb-8 print:hidden">
          <Link
            to="/treks"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Explore More Treks
          </Link>
          <div className="flex items-center gap-3">
            <Button
              onClick={handlePrint}
              variant="outline"
              size="sm"
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 gap-2 font-medium"
            >
              <Printer className="h-4 w-4" /> Print / Save PDF
            </Button>
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-white gap-2 font-medium">
                <MessageCircle className="h-4 w-4" /> WhatsApp Lead Guide
              </Button>
            </a>
          </div>
        </div>

        {/* Hero Confirmation Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10 print:hidden"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 mb-4">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span className="text-xs uppercase tracking-[0.25em] text-emerald-400 font-bold">
              {isPaid ? "Booking Confirmed & Locked" : "Reservation Held — Pending Wire Transfer"}
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-2">
            Pack Your Bags, <span className="text-amber-400">{customerName}!</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300">
            Your expedition to <span className="text-white font-bold">{trekName}</span> has been officially recorded.
          </p>
        </motion.div>

        {/* ══════════════════════════════════════════════════════════════
            OFFICIAL DIGITAL RECEIPT / EXPEDITION VOUCHER
            (High-contrast printable card)
        ══════════════════════════════════════════════════════════════ */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white text-slate-900 rounded-2xl md:rounded-3xl border border-slate-300 shadow-2xl p-6 sm:p-8 md:p-10 mb-12 print:p-0 print:border-0 print:shadow-none"
        >
          {/* Header & Verified Stamp */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-slate-200">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Mountain className="h-6 w-6 text-blue-700" />
                <h2 className="text-2xl font-black text-slate-950 tracking-tight">
                  HIMALAYAN SYNC TREKS
                </h2>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                Himalayan Sync Treks Private Limited · Govt. Regd. No: 312542/080/081
              </p>
              <p className="text-[11px] text-slate-500">
                TAAN & NMA Certified Himalayan Outfitter · Thamel, Kathmandu, Nepal
              </p>
            </div>

            {/* Official Stamp / Seal */}
            <div className="flex flex-col items-start md:items-end gap-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" /> Official Expedition Voucher
              </div>
              <div className="text-xs font-mono font-bold text-slate-700 mt-1">
                REF: <span className="text-blue-700 text-sm font-black">{reference}</span>
              </div>
              <span className="text-[10px] text-slate-500">
                Issued: {new Date(bookingData.createdAt || Date.now()).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
              </span>
            </div>
          </div>

          {/* Status Alert Bar */}
          <div className={`mt-6 p-4 rounded-xl flex items-center justify-between gap-4 ${
            isPaid
              ? "bg-emerald-50 border border-emerald-200 text-emerald-950"
              : "bg-amber-50 border border-amber-300 text-amber-950"
          }`}>
            <div className="flex items-center gap-3">
              {isPaid ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
              )}
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider">
                  {isPaid ? "Payment Status: Verified & Completed" : "Payment Status: Wire Transfer Pending Verification"}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isPaid
                    ? "Your reservation and permits are queued for processing with the local authorities."
                    : "Your expedition dates are held for 72 hours while your bank wire is finalized."}
                </p>
              </div>
            </div>
            <Badge className={`${
              isPaid ? "bg-emerald-600 text-white" : "bg-amber-600 text-white"
            } text-xs font-bold uppercase px-3 py-1 shadow-sm shrink-0`}>
              {isPaid ? "Confirmed" : "Held (72h)"}
            </Badge>
          </div>

          {/* 2-Column Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-8 text-xs">
            {/* Lead Traveler */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
                <User className="h-4 w-4 text-blue-600" /> Primary Traveler Information
              </h3>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Full Name:</span>
                <span className="col-span-2 font-bold text-slate-900">{customerName}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Email:</span>
                <span className="col-span-2 font-semibold text-slate-900">{bookingData.customerEmail || "Not provided"}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Phone / WA:</span>
                <span className="col-span-2 font-semibold text-slate-900">{bookingData.customerPhone || "Not provided"}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Country:</span>
                <span className="col-span-2 font-semibold text-slate-900">{bookingData.country || "International"}</span>
              </div>
            </div>

            {/* Expedition Logistics */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
                <Mountain className="h-4 w-4 text-blue-600" /> Expedition & Logistics
              </h3>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Trek Title:</span>
                <span className="col-span-2 font-bold text-slate-900">{trekName}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Travel Date:</span>
                <span className="col-span-2 font-bold text-blue-700">{travelDate}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Group Size:</span>
                <span className="col-span-2 font-semibold text-slate-900">{travelers} Person{travelers > 1 ? "s" : ""}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Special Notes:</span>
                <span className="col-span-2 font-normal text-slate-700 italic">
                  {bookingData.specialRequests || "Standard tea-house lodging package with licensed guide & porters."}
                </span>
              </div>
            </div>
          </div>

          {/* Itemized Financial Breakdown */}
          <div className="border border-slate-200 rounded-xl overflow-hidden mb-8">
            <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex justify-between font-bold text-xs text-slate-700 uppercase tracking-wider">
              <span>Item Description</span>
              <div className="flex gap-8">
                <span className="hidden sm:inline">Pax</span>
                <span>Amount (USD)</span>
              </div>
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              <div className="p-4 flex justify-between items-center">
                <div>
                  <p className="font-bold text-slate-900">{trekName} Full Package</p>
                  <p className="text-slate-500 text-[11px]">
                    Includes licensed guide, porter logistics, TIMS/ACAP/Sagarmatha permits, tea-house accommodations & meals on trail.
                  </p>
                </div>
                <div className="flex gap-8 items-center text-right">
                  <span className="hidden sm:inline font-medium text-slate-600">{travelers}</span>
                  <span className="font-bold text-slate-900">${(bookingData.subtotal || priceUSD).toLocaleString()}</span>
                </div>
              </div>

              {Boolean(bookingData.groupDiscount && bookingData.groupDiscount > 0) && (
                <div className="p-4 flex justify-between items-center bg-emerald-50/50 text-emerald-800">
                  <span>Group Tier Discount Applied</span>
                  <span className="font-bold">-${bookingData.groupDiscount?.toLocaleString()}</span>
                </div>
              )}

              <div className="p-4 bg-slate-50 flex justify-between items-baseline border-t border-slate-200">
                <div>
                  <span className="font-black text-sm text-slate-950 uppercase">Total Expedition Cost</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Mode: {paymentMethod} · Dual currency settlement
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-slate-950">${priceUSD.toLocaleString()} USD</div>
                  <div className="text-xs font-semibold text-slate-600">
                    Equivalent: NPR {priceNPR.toLocaleString()} (NPR @ 154.22)
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* NIMB Bank Transfer Callout (Shown prominently if Bank Transfer was selected) */}
          {isBankTransfer && (
            <div className="bg-amber-50/80 border border-amber-300 rounded-2xl p-6 mb-8 text-slate-900">
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="h-5 w-5 text-amber-700" />
                <h3 className="text-sm font-extrabold text-amber-950 uppercase tracking-wider">
                  NIMB Bank Wire Instructions
                </h3>
              </div>
              <p className="text-xs text-slate-700 mb-4">
                Please complete your wire transfer to our registered corporate account below. Mention your booking reference <strong className="text-slate-950 font-mono font-bold bg-amber-200/60 px-1.5 py-0.5 rounded">{reference}</strong> in the transaction remarks.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-white p-3 rounded-lg border border-amber-200 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Bank Name</span>
                    <p className="font-bold text-slate-900">{NIMB_BANK_DETAILS.bankName}</p>
                  </div>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => copy("Bank", NIMB_BANK_DETAILS.bankName)}>
                    {copiedKey === "Bank" ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-slate-500" />}
                  </Button>
                </div>

                <div className="bg-white p-3 rounded-lg border border-amber-200 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Account Name</span>
                    <p className="font-bold text-slate-900">{NIMB_BANK_DETAILS.accountName}</p>
                  </div>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => copy("Account Name", NIMB_BANK_DETAILS.accountName)}>
                    {copiedKey === "Account Name" ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-slate-500" />}
                  </Button>
                </div>

                <div className="bg-white p-3 rounded-lg border-2 border-amber-400 sm:col-span-2 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-amber-800 font-extrabold uppercase">Official Account Number</span>
                    <p className="font-mono font-black text-base text-slate-950 tracking-wider">{NIMB_BANK_DETAILS.accountNumber}</p>
                  </div>
                  <Button size="sm" variant="outline" className="h-8 text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300" onClick={() => copy("Account Number", NIMB_BANK_DETAILS.accountNumber)}>
                    {copiedKey === "Account Number" ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 mr-1" />}
                    Copy Number
                  </Button>
                </div>

                <div className="bg-white p-3 rounded-lg border border-amber-200 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">SWIFT / BIC Code</span>
                    <p className="font-mono font-bold text-slate-900">{NIMB_BANK_DETAILS.swift}</p>
                  </div>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => copy("SWIFT", NIMB_BANK_DETAILS.swift)}>
                    {copiedKey === "SWIFT" ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-slate-500" />}
                  </Button>
                </div>

                <div className="bg-white p-3 rounded-lg border border-amber-200 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Branch</span>
                    <p className="font-bold text-slate-900">{NIMB_BANK_DETAILS.branch}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Receipt Footer & Signatures */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-slate-500">
            <div>
              <p className="font-medium text-slate-700">Official Himalayan Sync Treks Pvt. Ltd. Expedition Voucher</p>
              <p className="text-[10px]">Valid for government permit issuance, TIMS registration, and tea-house clearance.</p>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <span className="font-mono font-bold text-[11px] text-slate-800">AUTHENTICATED DIGITAL RECEIPT</span>
            </div>
          </div>
        </motion.div>

        {/* ══════════════════════════════════════════════════════════════
            EXPEDITION TIMELINE & LOGISTICS PREVIEW (hidden on print)
        ══════════════════════════════════════════════════════════════ */}
        <div className="grid lg:grid-cols-5 gap-10 print:hidden">
          {/* Timeline */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2 rounded-3xl border border-white/10 p-6 md:p-8 bg-white/5 backdrop-blur-xl"
          >
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Mountain className="h-5 w-5 text-amber-400" /> Journey Milestones
            </h2>
            <div className="space-y-6">
              {timelineSteps.map((step, i) => {
                const stepRank = STATUS_RANK[step.key as StatusKey];
                const isDone = currentRank > stepRank;
                const isActive = currentRank === stepRank;
                return (
                  <div key={step.title} className="flex gap-4 relative">
                    {i < timelineSteps.length - 1 && (
                      <span className="absolute left-[15px] top-8 w-px h-full bg-gradient-to-b from-white/20 to-transparent" />
                    )}
                    <div className="shrink-0 mt-0.5">
                      {isDone && (
                        <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                          <CheckCircle2 className="h-5 w-5" />
                        </div>
                      )}
                      {isActive && (
                        <div className="w-8 h-8 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-400">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      )}
                      {!isDone && !isActive && (
                        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/20 flex items-center justify-center text-white/40">
                          <Circle className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 pb-1">
                      <p className={`text-sm font-bold ${!isDone && !isActive ? "text-white/40" : "text-white"}`}>
                        {step.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Guide Assignment & Action Center */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-3 space-y-6"
          >
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-400" /> Expedition Action Center
            </h2>

            {/* Guide Card */}
            {guide && (
              <div className="rounded-2xl border border-amber-400/30 p-6 bg-white/5 backdrop-blur-xl">
                <div className="flex items-center gap-2 mb-3">
                  <Award className="h-4 w-4 text-amber-400" />
                  <span className="text-xs uppercase tracking-wider text-amber-400 font-bold">
                    Assigned Lead Mountain Guide
                  </span>
                </div>
                <div className="flex items-start gap-4">
                  {guide.profile_image_url ? (
                    <img
                      src={guide.profile_image_url}
                      alt={guide.full_name}
                      className="w-16 h-16 rounded-xl object-cover border border-white/20 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0">
                      <User className="h-7 w-7 text-amber-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white">{guide.full_name}</h3>
                    {guide.post && <p className="text-xs text-amber-400 font-semibold">{guide.post}</p>}
                    {guide.experience && (
                      <p className="text-[11px] text-slate-400 mt-0.5 uppercase tracking-wider">{guide.experience}</p>
                    )}
                    {guide.bio && (
                      <p className="text-xs text-slate-300 mt-2 leading-relaxed line-clamp-2">{guide.bio}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Resource Buttons */}
            <div className="grid sm:grid-cols-3 gap-3">
              {resourceCards.map(({ icon: Icon, title, desc, cta, onClick }) => (
                <button
                  key={title}
                  onClick={onClick}
                  className="text-left rounded-xl border border-white/10 p-4 bg-white/5 hover:bg-white/10 hover:border-amber-400/40 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-400/30 flex items-center justify-center mb-3">
                      <Icon className="h-4 w-4 text-amber-400" />
                    </div>
                    <h4 className="text-xs font-bold text-white mb-1">{title}</h4>
                    <p className="text-[11px] text-slate-400 leading-snug line-clamp-2">{desc}</p>
                  </div>
                  <span className="mt-3 text-[11px] text-amber-400 font-bold uppercase tracking-wider inline-flex items-center gap-1">
                    {cta} →
                  </span>
                </button>
              ))}
            </div>

            {/* Direct WhatsApp Call to Action */}
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="block">
              <Button className="w-full h-14 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-base rounded-2xl shadow-lg transition-all gap-3">
                <MessageCircle className="h-5 w-5" /> Start Trip Coordination via WhatsApp
              </Button>
            </a>
            <p className="text-center text-xs text-slate-400">
              Our Kathmandu operational desk is online 7 days a week to review your flight details and preparation.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default BookingSuccess;
