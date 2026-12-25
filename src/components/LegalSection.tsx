import { Link } from "react-router-dom";
import { Shield, FileText, Lock, ArrowRight } from "lucide-react";

const LegalSection = () => {
  return (
    <section id="legal" className="py-24 lg:py-32 bg-muted/30">
      <div className="container mx-auto px-6 lg:px-8 max-w-4xl">
        <div className="text-center mb-16">
          <span className="font-body text-xs uppercase tracking-[0.3em] text-accent mb-3 block">Legal &amp; Compliance</span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Terms, Privacy &amp; <span className="text-primary">Policies</span>
          </h2>
          <p className="font-body text-sm text-muted-foreground max-w-xl mx-auto">
            Transparent, government-compliant travel agreements protecting your booking across Nepal, Bhutan, Tibet, and India.
          </p>
        </div>

        {/* Terms & Conditions Card */}
        <div className="bg-card rounded-2xl border border-border p-8 md:p-12 mb-8 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-bold text-foreground">Terms &amp; Conditions</h3>
            </div>
            <Link
              to="/terms-and-conditions"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-accent transition-colors"
            >
              Read full document <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-4 font-body text-sm text-muted-foreground leading-relaxed">
            <p><strong className="text-foreground">1. Booking &amp; Deposits:</strong> For Nepal trips, a 20% non-refundable deposit is required at booking. For Bhutan, Tibet, and India trips, a 30% non-refundable deposit is required at booking.</p>
            <p><strong className="text-foreground">2. Cancellation Policy:</strong> For Nepal trips, cancellations 20+ days prior retain the 20% deposit and refund the rest; cancellations inside 20 days are 100% non-refundable. For Bhutan/Tibet/India, cancellations 30+ days prior retain 30%; inside 30 days is 100% non-refundable.</p>
            <p><strong className="text-foreground">3. Rescheduling:</strong> Nepal trips include one free reschedule at least 20 days prior (lifetime travel credit). Bhutan, Tibet &amp; India trips require 30 days notice with a $500 fee.</p>
            <p><strong className="text-foreground">4. Mandatory Travel Insurance:</strong> Comprehensive travel insurance covering high-altitude trekking and emergency helicopter rescue up to your itinerary max altitude is required.</p>
            <p><strong className="text-foreground">5. Governing Law:</strong> These terms are governed by the laws of Nepal and the courts of Kathmandu, Nepal.</p>
          </div>
        </div>

        {/* Privacy Policy Card */}
        <div className="bg-card rounded-2xl border border-border p-8 md:p-12 mb-8 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-bold text-foreground">Privacy Policy</h3>
            </div>
            <Link
              to="/privacy-policy"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-accent transition-colors"
            >
              Read full policy <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-4 font-body text-sm text-muted-foreground leading-relaxed">
            <p><strong className="text-foreground">Information We Collect:</strong> Full legal name, passport scans, photographs, flight itineraries, travel insurance details, medical disclosures, and payment records for permit and visa issuance.</p>
            <p><strong className="text-foreground">How We Use Your Data:</strong> To secure government permits (TIMS, National Parks, Tibet Permits, Indian ILP/PAP), book domestic flights and lodges, and coordinate emergency rescue operations.</p>
            <p><strong className="text-foreground">Data Protection:</strong> Data is encrypted, never sold or traded, and handled solely on a need-to-know basis with licensed authorities and emergency services.</p>
            <p><strong className="text-foreground">Contact:</strong> Reach our Data Protection Officer at <a href="mailto:info@himalayansync.com" className="text-primary underline">info@himalayansync.com</a>.</p>
          </div>
        </div>

        {/* Participant Liability Waiver Card */}
        <div className="bg-card rounded-2xl border border-border p-8 md:p-12 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Lock className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-bold text-foreground">Liability Waiver</h3>
            </div>
            <Link
              to="/liability-waiver"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-accent transition-colors"
            >
              View &amp; print waiver <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="font-body text-sm text-muted-foreground leading-relaxed">
            All participants on treks and expeditions across Nepal, Bhutan, Tibet, and India are required to review and sign the official Participant Liability Waiver &amp; Assumption of Risk prior to departure.
          </p>
        </div>

      </div>
    </section>
  );
};

export default LegalSection;
