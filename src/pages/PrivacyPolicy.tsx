import { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Lock, FileText, CheckCircle2, Mail, MapPin, Phone, ArrowRight, Eye, RefreshCw } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";

const PrivacyPolicy = () => {
  useEffect(() => {
    document.title = "Privacy Policy — Himalayan Sync Treks";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Navbar />

      {/* Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white pt-32 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider mb-4">
            <Shield className="h-3.5 w-3.5" /> Official Company Policy
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            HIMALAYAN SYNC PRIVACY POLICY
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
            Effective Date: November 14, 2026 &nbsp;|&nbsp; Operating Destinations: Nepal, Bhutan, Tibet &amp; India
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link
              to="/terms-and-conditions"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
            >
              <FileText className="h-3.5 w-3.5" /> Terms and Conditions <ArrowRight className="h-3 w-3" />
            </Link>
            <Link
              to="/liability-waiver"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
            >
              <Lock className="h-3.5 w-3.5" /> Participant Liability Waiver <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-10 md:p-12 shadow-sm space-y-10">

          {/* Intro */}
          <div className="border-b border-slate-100 pb-8">
            <p className="text-slate-700 text-base md:text-lg leading-relaxed">
              Himalayan Sync (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) is committed to protecting your privacy and safeguarding your personal information. This Privacy Policy explains how we collect, use, disclose, and protect your data when you visit our website, submit an inquiry, or book a trek or tour with us in Nepal, Bhutan, Tibet, or India.
            </p>
          </div>

          {/* Section 1 */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">
                1
              </span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                Information We Collect
              </h2>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              To arrange high-altitude treks, cross-border permits, visas, and emergency support, we collect the following categories of personal information:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" /> Contact &amp; Identity Details
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Full legal name (as shown on your passport), email address, phone/WhatsApp number, home address, nationality, date of birth, and gender.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" /> Travel &amp; Permit Documents
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  High-resolution passport scans, passport numbers and expiration dates, passport-sized photographs (2×2 inch), visa copies, and flight itineraries required for restricted area permits (e.g., Tibet Travel Permits, Bhutan Visas, and India Inner Line / Protected Area Permits).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" /> Health, Fitness &amp; Insurance Information
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Travel insurance policy numbers, emergency rescue coverage details, dietary requirements, allergies, and relevant pre-existing medical conditions disclosed for high-altitude safety.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" /> Emergency Contact Information
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Name, relationship, and phone/email details of your designated next-of-kin or emergency contact.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" /> Payment &amp; Billing Data
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Transaction records, billing details, and payment confirmation receipts. Credit card details are processed securely through encrypted third-party payment gateways and are never stored on Himalayan Sync servers.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" /> Technical &amp; Website Data
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  IP address, browser type, device information, and cookie data collected automatically to improve website performance and user experience.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">
                2
              </span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                How We Use Your Information
              </h2>
            </div>
            <ul className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                <div>
                  <strong className="text-slate-900">Trip Execution &amp; Logistics:</strong> To reserve domestic mountain flights, hotels, teahouses, transportation, and local guides across Nepal, Bhutan, Tibet, and India.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                <div>
                  <strong className="text-slate-900">Government Permits &amp; Visas:</strong> To apply for trekking permits (such as TIMS, National Park permits, Restricted Area Permits, Tibet Permits, and Indian ILP/PAP permits) with relevant tourism and immigration authorities.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                <div>
                  <strong className="text-slate-900">Safety &amp; Emergency Response:</strong> To coordinate medical assistance, helicopter evacuations, or insurance claims in the event of altitude sickness, injury, or severe weather delays.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                <div>
                  <strong className="text-slate-900">Customer Communication:</strong> To send pre-trip briefings, packing lists, itinerary updates, and respond to your inquiries.
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                <div>
                  <strong className="text-slate-900">Marketing &amp; Updates:</strong> With your consent, to share seasonal trekking offers or company news. You may opt out at any time.
                </div>
              </li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">
                3
              </span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                Sharing and Disclosure of Information
              </h2>
            </div>
            <p className="text-slate-700 text-sm leading-relaxed">
              We never sell, rent, or trade your personal data. We share your information strictly on a need-to-know basis with:
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700 pl-4 border-l-2 border-blue-200">
              <li><strong className="text-slate-900">Government &amp; Immigration Authorities:</strong> Tourism boards, national park offices, and immigration departments in Nepal, Bhutan, Tibet, and India for mandatory visa and permit issuance.</li>
              <li><strong className="text-slate-900">Trusted Operational Partners:</strong> Local licensed trekking guides, partner operators in Bhutan/Tibet/India, domestic airlines, and accommodation providers.</li>
              <li><strong className="text-slate-900">Emergency &amp; Insurance Providers:</strong> Search-and-rescue helicopter operators, medical facilities, and your travel insurance company during an emergency or claim process.</li>
              <li><strong className="text-slate-900">Payment Processors:</strong> Secure banking and online payment partners to process deposits and trip balances.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">
                4
              </span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                Data Security and Retention
              </h2>
            </div>
            <p className="text-slate-700 text-sm leading-relaxed">
              We implement appropriate technical and organizational safeguards—including SSL encryption, restricted staff access, and secure cloud storage—to protect your passport scans and personal records against unauthorized access or loss. We retain your personal data only for as long as necessary to fulfill your travel arrangements, comply with Nepalese tax and tourism regulations, or support post-trip insurance documentation.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">
                5
              </span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                Cookies and Tracking Technologies
              </h2>
            </div>
            <p className="text-slate-700 text-sm leading-relaxed">
              Our website uses cookies to remember your preferences, analyze site traffic, and enhance browsing speed. You can disable or manage cookies through your browser settings at any time, though certain website features may be affected.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">
                6
              </span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                Your Privacy Rights
              </h2>
            </div>
            <p className="text-slate-700 text-sm leading-relaxed">
              Depending on your jurisdiction, you have the right to:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-1">Access &amp; Correction</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Request a copy of personal data held about you or ask to update inaccurate records.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-1">Deletion</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Request deletion of your personal records once trip and legal retention obligations expire.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-1">Withdraw Consent</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Opt out of promotional communications or restrict non-essential data processing at any time.
                </p>
              </div>
            </div>
          </section>

          {/* Section 7 */}
          <section className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">
                7
              </span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                Governing Law &amp; Contact Us
              </h2>
            </div>
            <p className="text-slate-700 text-sm leading-relaxed">
              This Privacy Policy is governed by the laws of Nepal. If you have questions about this policy or wish to exercise your privacy rights, please contact our Data Protection Officer at:
            </p>
            <div className="p-5 rounded-xl bg-blue-50/70 border border-blue-200 text-sm space-y-1 text-slate-800">
              <p className="font-bold text-blue-950">Himalayan Sync Treks &amp; Expeditions Pvt. Ltd.</p>
              <p className="flex items-center gap-2 text-slate-700"><MapPin className="h-4 w-4 text-blue-600 shrink-0" /> Thamel, Kathmandu, Nepal</p>
              <p className="flex items-center gap-2 text-slate-700">
                <Mail className="h-4 w-4 text-blue-600 shrink-0" />
                <span>Email: <a href="mailto:info@himalayansync.com" className="font-semibold text-blue-700 hover:underline">info@himalayansync.com</a></span>
              </p>
              <p className="flex items-center gap-2 text-slate-700"><Phone className="h-4 w-4 text-blue-600 shrink-0" /> Phone / WhatsApp: +977 9808775138</p>
            </div>
          </section>

        </div>
      </main>

      <WhatsAppButton />
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
