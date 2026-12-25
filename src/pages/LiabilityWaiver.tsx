import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, FileText, CheckCircle2, Lock, ArrowRight, Printer, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";

const LiabilityWaiver = () => {
  useEffect(() => {
    document.title = "Liability Waiver & Assumption of Risk — Himalayan Sync Treks";
    window.scrollTo(0, 0);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans print:bg-white print:text-black">
      <div className="print:hidden">
        <Navbar />
      </div>

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white pt-32 pb-20 print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider mb-4">
            <ShieldAlert className="h-3.5 w-3.5" /> Mandatory Legal Agreement
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            PARTICIPANT LIABILITY WAIVER &amp; ASSUMPTION OF RISK
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
            Required for All Treks &amp; Tours in Nepal, Bhutan, Tibet &amp; India &nbsp;|&nbsp; Version 2026.1
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Button
              type="button"
              onClick={handlePrint}
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 text-xs font-semibold gap-1.5"
            >
              <Printer className="h-3.5 w-3.5" /> Print or Save PDF
            </Button>
            <Link
              to="/terms-and-conditions"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
            >
              <FileText className="h-3.5 w-3.5" /> Terms and Conditions <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 print:py-0 print:px-0">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-10 md:p-12 shadow-sm space-y-10 print:border-none print:shadow-none print:p-0">

          {/* Heading for print */}
          <div className="hidden print:block text-center border-b pb-4 mb-6">
            <h1 className="text-2xl font-bold uppercase tracking-tight">HIMALAYAN SYNC</h1>
            <h2 className="text-lg font-semibold text-slate-800">PARTICIPANT LIABILITY WAIVER &amp; ASSUMPTION OF RISK</h2>
            <p className="text-xs text-slate-500">Required for All Treks &amp; Tours in Nepal, Bhutan, Tibet &amp; India</p>
          </div>

          {/* Warning Callout */}
          <div className="p-4 sm:p-5 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-950 text-xs sm:text-sm leading-relaxed flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-rose-600 mt-0.5 shrink-0" />
            <div>
              <strong className="font-bold">IMPORTANT LEGAL DOCUMENT — PLEASE READ CAREFULLY BEFORE SIGNING.</strong> By signing this Agreement, you acknowledge the inherent hazards of high-altitude trekking and adventure travel and waive certain legal rights, including the right to sue Himalayan Sync.
            </div>
          </div>

          {/* Participant Information Fill-in Box */}
          <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/50 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-2">
              Participant &amp; Emergency Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <span className="font-semibold text-slate-700">Participant Full Name (as on Passport):</span>
                <div className="h-9 border-b border-slate-400 border-dashed bg-white/70 px-2 flex items-center text-slate-900"></div>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-slate-700">Trip / Trek Name &amp; Destination:</span>
                <div className="h-9 border-b border-slate-400 border-dashed bg-white/70 px-2 flex items-center text-slate-900"></div>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-slate-700">Passport Number &amp; Nationality:</span>
                <div className="h-9 border-b border-slate-400 border-dashed bg-white/70 px-2 flex items-center text-slate-900"></div>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-slate-700">Trip Start &amp; End Dates:</span>
                <div className="h-9 border-b border-slate-400 border-dashed bg-white/70 px-2 flex items-center text-slate-900"></div>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-slate-700">Travel Insurance Provider &amp; Policy #:</span>
                <div className="h-9 border-b border-slate-400 border-dashed bg-white/70 px-2 flex items-center text-slate-900"></div>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-slate-700">24/7 Emergency Insurance Phone #:</span>
                <div className="h-9 border-b border-slate-400 border-dashed bg-white/70 px-2 flex items-center text-slate-900"></div>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-slate-700">Emergency Contact Name &amp; Relationship:</span>
                <div className="h-9 border-b border-slate-400 border-dashed bg-white/70 px-2 flex items-center text-slate-900"></div>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-slate-700">Emergency Contact Phone / Email:</span>
                <div className="h-9 border-b border-slate-400 border-dashed bg-white/70 px-2 flex items-center text-slate-900"></div>
              </div>
            </div>
          </div>

          {/* 1. Acknowledgment of Inherent Risks */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">1</span>
              <h2 className="text-xl font-bold text-slate-900">Acknowledgment of Inherent Risks</h2>
            </div>
            <div className="pl-11 space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p>
                I understand that participating in treks, tours, and expeditions with Himalayan Sync in Nepal, Bhutan, Tibet, and India involves significant inherent risks that cannot be eliminated regardless of the care taken. These risks include, but are not limited to:
              </p>
              <ul className="space-y-2 list-disc pl-5">
                <li><strong className="text-slate-900">High-Altitude Illnesses:</strong> Acute Mountain Sickness (AMS), High Altitude Pulmonary Edema (HAPE), High Altitude Cerebral Edema (HACE), dehydration, hypothermia, and frostbite.</li>
                <li><strong className="text-slate-900">Terrain &amp; Environmental Hazards:</strong> Steep, uneven, icy, or rocky trails; landslides, rockfalls, avalanches, flash floods, earthquakes, and rapidly changing extreme mountain weather.</li>
                <li><strong className="text-slate-900">Remote Locations &amp; Limited Medical Care:</strong> Operating in remote Himalayan regions with limited communication and medical infrastructure, where emergency evacuation depends on weather and helicopter availability.</li>
                <li><strong className="text-slate-900">Transportation &amp; Travel Risks:</strong> Delays, cancellations, or accidents involving mountain aircraft (such as Lukla, Leh, or Paro flights), helicopters, off-road vehicles, pack animals, or river crossings.</li>
              </ul>
            </div>
          </section>

          {/* 2. Express Assumption of Risk */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">2</span>
              <h2 className="text-xl font-bold text-slate-900">Express Assumption of Risk</h2>
            </div>
            <p className="pl-11 text-xs sm:text-sm text-slate-700 leading-relaxed">
              I confirm that my participation in this trip is entirely voluntary. I knowingly and freely assume all risks, both known and unknown, associated with travel, physical exertion, high altitude, and local conditions, even if arising from unforeseen circumstances.
            </p>
          </section>

          {/* 3. Medical Fitness & Guide Authority */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">3</span>
              <h2 className="text-xl font-bold text-slate-900">Medical Fitness &amp; Guide Authority</h2>
            </div>
            <div className="pl-11 space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p><strong>Physical &amp; Mental Readiness:</strong> I certify that I am physically and mentally fit for the demands of this itinerary, have consulted a physician as recommended, and have disclosed all pre-existing medical conditions, allergies, or medications to Himalayan Sync prior to departure.</p>
              <p><strong>Authority of Trip Leader:</strong> I agree to follow all safety instructions given by Himalayan Sync guides and leaders. I acknowledge that the guide has final authority to alter the itinerary, turn back, or require my descent if my health, safety, or conduct threatens myself or the group.</p>
            </div>
          </section>

          {/* 4. Mandatory Travel Insurance */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">4</span>
              <h2 className="text-xl font-bold text-slate-900">Mandatory Travel &amp; Evacuation Insurance</h2>
            </div>
            <p className="pl-11 text-xs sm:text-sm text-slate-700 leading-relaxed">
              I confirm that I hold comprehensive travel insurance valid for the full duration of my trip, explicitly covering medical treatment, trip interruption, repatriation, and high-altitude emergency helicopter rescue up to the maximum elevation of my itinerary. I accept full financial responsibility for any rescue, helicopter charter, medical, or extra accommodation expenses not covered by my insurer.
            </p>
          </section>

          {/* 5. Release of Liability and Indemnification */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">5</span>
              <h2 className="text-xl font-bold text-slate-900">Release of Liability and Indemnification</h2>
            </div>
            <p className="pl-11 text-xs sm:text-sm text-slate-700 leading-relaxed">
              To the fullest extent permitted by applicable law, I—on behalf of myself, my heirs, executors, administrators, and assigns—hereby release, waive, discharge, and hold harmless Himalayan Sync, its owners, directors, employees, trekking guides, porters, and local agents from any and all liability, claims, demands, or causes of action for personal injury, illness, death, property loss, or travel delays arising out of or connected with my participation in the trip.
            </p>
          </section>

          {/* 6. Governing Law */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">6</span>
              <h2 className="text-xl font-bold text-slate-900">Governing Law</h2>
            </div>
            <p className="pl-11 text-xs sm:text-sm text-slate-700 leading-relaxed">
              This Agreement shall be governed by and construed in accordance with the laws of Nepal. Any disputes arising under this Waiver shall be subject to the exclusive jurisdiction of the courts in Kathmandu, Nepal.
            </p>
          </section>

          {/* 7. Participant Declaration & Signature */}
          <section className="space-y-4 pt-6 border-t border-slate-200">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">7</span>
              <h2 className="text-xl font-bold text-slate-900">Participant Declaration &amp; Signature</h2>
            </div>
            <p className="pl-11 text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
              I have carefully read this Liability Waiver and Assumption of Risk, fully understand its terms, and sign it freely and voluntarily without any inducement.
            </p>

            <div className="pl-11 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-700">
              <div className="space-y-2">
                <span className="font-semibold text-slate-900">Participant Signature:</span>
                <div className="h-16 border-b border-slate-400 bg-slate-50/50 rounded-t px-2 flex items-end pb-1 text-[11px] text-slate-400 italic">
                  Sign above
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-semibold text-slate-900">Date:</span>
                <div className="h-16 border-b border-slate-400 bg-slate-50/50 rounded-t px-2 flex items-end pb-1 text-[11px] text-slate-400 italic">
                  DD / MM / YYYY
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-semibold text-slate-900">Parent/Guardian Signature (if under 18):</span>
                <div className="h-16 border-b border-slate-400 bg-slate-50/50 rounded-t px-2 flex items-end pb-1 text-[11px] text-slate-400 italic">
                  Guardian signature
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-semibold text-slate-900">Parent/Guardian Printed Name:</span>
                <div className="h-16 border-b border-slate-400 bg-slate-50/50 rounded-t px-2 flex items-end pb-1 text-[11px] text-slate-400 italic">
                  Guardian full legal name
                </div>
              </div>
            </div>
          </section>

        </div>
      </main>

      <div className="print:hidden">
        <WhatsAppButton />
        <Footer />
      </div>
    </div>
  );
};

export default LiabilityWaiver;
