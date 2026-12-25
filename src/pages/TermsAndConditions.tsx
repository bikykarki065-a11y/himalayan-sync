import { useEffect } from "react";
import { Link } from "react-router-dom";
import { FileText, Shield, AlertTriangle, CheckCircle2, Clock, DollarSign, Plane, Mountain, Lock, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";

const TermsAndConditions = () => {
  useEffect(() => {
    document.title = "Terms & Conditions — Himalayan Sync Treks";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Navbar />

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white pt-32 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider mb-4">
            <FileText className="h-3.5 w-3.5" /> Official Booking Contract
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            HIMALAYAN SYNC TERMS AND CONDITIONS
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
            Last Updated: November 14, 2026 &nbsp;|&nbsp; Operating Destinations: Nepal, Bhutan, Tibet &amp; India
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link
              to="/privacy-policy"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
            >
              <Shield className="h-3.5 w-3.5" /> Privacy Policy <ArrowRight className="h-3 w-3" />
            </Link>
            <Link
              to="/liability-waiver"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
            >
              <Lock className="h-3.5 w-3.5" /> Liability Waiver <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-10 md:p-12 shadow-sm space-y-12">

          {/* 1. Acceptance */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">1</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">Acceptance of Terms</h2>
            </div>
            <p className="text-slate-700 text-sm md:text-base leading-relaxed pl-11">
              These Terms and Conditions apply when you book a trip directly with Himalayan Sync. If you book our trip services through a third party or travel agent, you are also subject to their terms and conditions in addition to ours.
            </p>
          </section>

          {/* 2. Booking and Deposits */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">2</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">Booking and Deposits</h2>
            </div>
            <div className="pl-11 space-y-4">
              <p className="text-slate-700 text-sm leading-relaxed">
                You can make a booking through our website or by submitting a manual booking form via email.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <span className="text-base">🇳🇵</span> Nepal Trips
                  </h3>
                  <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
                    <li><strong className="text-slate-900">Deposit:</strong> A non-refundable deposit of 20% of the total trip cost is required to secure your booking.</li>
                    <li><strong className="text-slate-900">Remaining Balance:</strong> Settled during the pre-trip meeting upon your arrival in Nepal, or paid in advance via credit card or bank transfer.</li>
                    <li><strong className="text-slate-900">Last-Minute Bookings:</strong> Accepted up to 10 days before departure, subject to availability. Full payment required at booking (non-refundable).</li>
                  </ul>
                </div>

                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <span className="text-base">🇧🇹 🇨🇳 🇮🇳</span> Bhutan, Tibet &amp; India Trips
                  </h3>
                  <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
                    <li><strong className="text-slate-900">Deposit:</strong> A non-refundable deposit of 30% of the total trip cost is required to secure your booking.</li>
                    <li><strong className="text-slate-900">Remaining Balance:</strong> Settled in USD by credit card or bank transfer at least 30 days before departure.</li>
                    <li><strong className="text-slate-900">Last-Minute Bookings:</strong> Accepted up to 30 days before departure, subject to availability. Full payment required at booking (non-refundable).</li>
                  </ul>
                </div>
              </div>

              {/* Policy Summary Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 mt-4">
                <table className="w-full text-xs text-left text-slate-700">
                  <thead className="bg-slate-100 text-slate-900 uppercase font-bold text-[11px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Policy Item</th>
                      <th className="py-3 px-4">Nepal Trips</th>
                      <th className="py-3 px-4">Bhutan, Tibet &amp; India Trips</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-900">Deposit Required</td>
                      <td className="py-3 px-4 text-blue-700 font-bold">20% of total trip cost</td>
                      <td className="py-3 px-4 text-blue-700 font-bold">30% of total trip cost</td>
                    </tr>
                    <tr className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-900">Deposit Status</td>
                      <td className="py-3 px-4 text-rose-700 font-bold">NON-REFUNDABLE</td>
                      <td className="py-3 px-4 text-rose-700 font-bold">NON-REFUNDABLE</td>
                    </tr>
                    <tr className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-900">Remaining Balance</td>
                      <td className="py-3 px-4">Pay upon arrival in Nepal or in advance</td>
                      <td className="py-3 px-4">Must be paid at least 30 days before departure</td>
                    </tr>
                    <tr className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-900">Last-Minute Deadline</td>
                      <td className="py-3 px-4">Up to 10 days before departure</td>
                      <td className="py-3 px-4">Up to 30 days before departure</td>
                    </tr>
                    <tr className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-slate-900">Last-Minute Payment</td>
                      <td className="py-3 px-4">Full payment at booking (non-refundable)</td>
                      <td className="py-3 px-4">Full payment at booking (non-refundable)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 3. Payment Methods */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">3</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">Payment Methods &amp; Currency</h2>
            </div>
            <div className="pl-11 space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <p>If you choose to pay in a currency other than USD, the amount will be converted to USD using the applicable exchange rate at the time of payment (based on Nepal Rastra Bank rate or our payment processor rate).</p>
              <ul className="space-y-2 text-xs text-slate-700 list-disc pl-5">
                <li><strong className="text-slate-900">Online Payment / Credit Card:</strong> We accept major cards (Visa, Mastercard, American Express). A card processing fee of 3.5% applies to online and terminal card transactions.</li>
                <li><strong className="text-slate-900">Wire Transfer:</strong> Bank account details are provided upon request via email. Clients are responsible for all bank transaction fees associated with the transfer.</li>
                <li><strong className="text-slate-900">Cash:</strong> We accept cash payments in major currencies (USD, EUR, GBP, AUD, CAD). All bills must be new, clean, and undamaged. For USD payments, bills older than the 2009 series will not be accepted.</li>
              </ul>
            </div>
          </section>

          {/* 4. Cancellation Policy */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">4</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">Cancellation and Refund Policy</h2>
            </div>
            <div className="pl-11 space-y-3">
              <p className="text-sm text-slate-700">We encourage clients to consider rescheduling their trip instead of cancelling. To cancel a trip, you must send a valid written notice via email to <strong className="text-slate-900">info@himalayansync.com</strong>.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900">Nepal Trips Cancellation</h4>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong>20 Days or More Before Departure:</strong> Written notice required. We will deduct the 20% non-refundable deposit and refund any remaining amount paid.
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong>Less Than 20 Days Before Departure:</strong> A 100% cancellation charge applies with no refund. We provide official receipts and supporting documentation for your travel insurance claim.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">Bhutan, Tibet &amp; India Cancellation</h4>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong>30 Days or More Before Departure:</strong> Written notice required. We will deduct the 30% non-refundable deposit and refund any remaining amount paid.
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong>Less Than 30 Days Before Departure:</strong> The full amount paid is non-refundable. We provide supporting documentation to assist with your travel insurance claim.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 5. Rescheduling */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">5</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">Rescheduling and Trip Transfers</h2>
            </div>
            <div className="pl-11 space-y-2 text-sm text-slate-700 leading-relaxed">
              <p><strong>Nepal Trips:</strong> You must notify us in writing at least 20 days before your scheduled departure (or 20 days before a new, earlier departure date). One complimentary reschedule or transfer is permitted, and your 20% deposit remains valid as lifetime travel credit with Himalayan Sync. Any subsequent reschedule or transfer incurs a service fee of USD 200 per person.</p>
              <p><strong>Bhutan, Tibet, and India Trips:</strong> Written notice is required at least 30 days before your scheduled departure. A service fee of USD 500 per person applies for postponing, preponing, rescheduling, or transferring your trip to another person.</p>
              <p><strong>Replacement Travelers:</strong> Clients who choose to transfer their booking to another person are responsible for finding a suitable replacement traveler.</p>
            </div>
          </section>

          {/* 6. Incomplete Trips */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">6</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">Incomplete Trips</h2>
            </div>
            <p className="pl-11 text-sm text-slate-700 leading-relaxed">
              In case of any failure to complete the trip for whatever reason, Himalayan Sync is not liable for refunds on any unused meals, accommodations, or services. Furthermore, if you commit any unlawful act during the trip and are compelled to leave the destination or country, no refunds will be issued.
            </p>
          </section>

          {/* 7. Passports & Visas */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">7</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">Passports, Visas, and Permits</h2>
            </div>
            <ul className="pl-11 space-y-2 text-xs md:text-sm text-slate-700 list-disc pl-5">
              <li><strong>Passport Validity:</strong> You must hold a valid passport that remains valid for at least 6 months beyond your planned return date for all destinations.</li>
              <li><strong>Nepal Visas:</strong> You may obtain a Nepalese Tourist Visa upon arrival at Kathmandu Airport or online via the Department of Immigration within 15 days prior to arrival. Visa fees are the client&apos;s responsibility.</li>
              <li><strong>India Visas &amp; Permits:</strong> Clients are responsible for obtaining their own Indian Tourist Visa or e-Visa. For restricted regions (Sikkim, Ladakh, Arunachal Pradesh), Himalayan Sync arranges required Inner Line Permits (ILP) or Protected Area Permits (PAP).</li>
              <li><strong>Bhutan &amp; Tibet Visas and Permits:</strong> Himalayan Sync handles all necessary visas and travel permits for Bhutan and Tibet, and the cost is included in your trip price. We request a clear passport scan, 2×2-inch color photo, and travel insurance at booking.</li>
            </ul>
          </section>

          {/* 8. Unforeseen Circumstances */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">8</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">Unforeseen Circumstances &amp; Flight Delays</h2>
            </div>
            <div className="pl-11 space-y-2 text-sm text-slate-700 leading-relaxed">
              <p><strong>Force Majeure:</strong> All trips in Nepal, Bhutan, Tibet, and India are carried out in compliance with local regulations. Himalayan Sync is not responsible for itinerary changes or extra expenses caused by unforeseen events beyond our control, including government restrictions, local politics, adverse weather, pandemics, road closures, flight delays/cancellations, or natural disasters (earthquakes, landslides, floods, snowfall, avalanches).</p>
              <p><strong>Domestic Mountain Flights (Lukla, Leh, Paro):</strong> Flight delays and cancellations are common in mountainous regions due to weather. We strongly recommend planning 1 to 2 extra buffer days at the end of your itinerary so you do not miss your international flight home.</p>
              <p><strong>Emergency Helicopter Charters:</strong> If scheduled flights (such as to/from Lukla) are canceled due to weather and a shared helicopter charter is required to maintain your trek schedule, the client is responsible for the cost (advised to budget at least USD 550 per person, one-way). We will provide receipts and airline letters to support your insurance claim.</p>
            </div>
          </section>

          {/* 9. Risk & Insurance */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">9</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">Risk, Health, and Travel Insurance</h2>
            </div>
            <div className="pl-11 space-y-2 text-sm text-slate-700 leading-relaxed">
              <p><strong>Assumption of Risk:</strong> Adventure travel and high-altitude trekking involve inherent risks, including personal injury, illness, altitude sickness, death, or property damage. By booking with Himalayan Sync, you acknowledge and accept these risks and agree that Himalayan Sync, its employees, guides, and agents shall not be liable for injury, death, or loss of personal property.</p>
              <p><strong>Mandatory Travel Insurance:</strong> Comprehensive travel insurance is mandatory for all clients. Your policy must cover weather delays, medical expenses, trip cancellations, natural disasters, repatriation, and high-altitude emergency helicopter rescue/air ambulance services.</p>
              <p><strong>Health &amp; Fitness:</strong> You are responsible for ensuring you are physically and mentally fit for high-altitude travel and should consult a doctor prior to departure. Please disclose any pre-existing medical conditions or disabilities at the time of booking.</p>
              <p><strong>Children:</strong> Participants under the age of 18 must be accompanied by a parent or legal guardian.</p>
            </div>
          </section>

          {/* 10. Pricing & Accommodation */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">10</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">Pricing and Accommodation</h2>
            </div>
            <div className="pl-11 space-y-1 text-sm text-slate-700 leading-relaxed">
              <p><strong>Occupancy:</strong> Most trip packages are based on double occupancy. If you are traveling solo without a roommate, a single room supplement fee will apply and will be disclosed at the time of booking.</p>
              <p><strong>Price Changes:</strong> Himalayan Sync reserves the right to adjust trip prices listed in marketing materials prior to booking confirmation.</p>
            </div>
          </section>

          {/* 11. Behavior & Media */}
          <section className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">11</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">Participant Behavior &amp; Media Use</h2>
            </div>
            <div className="pl-11 space-y-1 text-sm text-slate-700 leading-relaxed">
              <p><strong>Conduct:</strong> Himalayan Sync reserves the right to immediately terminate your participation without refund if your behavior is deemed unacceptable, causes distress to fellow travelers, damages property, or violates local laws. You will bear responsibility for any costs or damages resulting from your actions.</p>
              <p><strong>Photography &amp; Media:</strong> Unless you notify us in writing prior to the trip, Himalayan Sync may use photographs or videos captured during the trip for commercial or promotional purposes without further consent or compensation.</p>
            </div>
          </section>

          {/* 12. Governing Law */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center shrink-0">12</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">Complaints and Governing Law</h2>
            </div>
            <div className="pl-11 space-y-2 text-sm text-slate-700 leading-relaxed">
              <p><strong>Complaints:</strong> If you have any concerns or complaints during your trip, please inform our guide or office staff immediately so we can address and resolve the issue promptly.</p>
              <p><strong>Governing Law:</strong> Himalayan Sync&apos;s main office is located in Kathmandu, Nepal. These Terms and Conditions are governed by the laws of Nepal, and any disputes arising from them shall be settled exclusively by the courts situated in Kathmandu, Nepal.</p>
            </div>
          </section>

        </div>
      </main>

      <WhatsAppButton />
      <Footer />
    </div>
  );
};

export default TermsAndConditions;
