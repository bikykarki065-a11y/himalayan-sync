import { Shield, FileText } from "lucide-react";

const LegalSection = () => {
  return (
    <section id="legal" className="py-24 lg:py-32 bg-muted/30">
      <div className="container mx-auto px-6 lg:px-8 max-w-4xl">
        <div className="text-center mb-16">
          <span className="font-body text-xs uppercase tracking-[0.3em] text-accent mb-3 block">Legal</span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            Terms & <span className="text-primary">Policies</span>
          </h2>
        </div>

        {/* Terms & Conditions */}
        <div className="bg-card rounded-2xl border border-border p-8 md:p-12 mb-8 shadow-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-display text-2xl font-bold text-foreground">Terms & Conditions</h3>
          </div>
          <div className="space-y-4 font-body text-sm text-muted-foreground leading-relaxed">
            <p><strong className="text-foreground">1. Booking & Payment:</strong> A 25% non-refundable deposit is required to confirm your booking. The remaining balance is due 30 days before the trek start date. Payments can be made via bank transfer, PayPal, or Stripe.</p>
            <p><strong className="text-foreground">2. Cancellation Policy:</strong> Cancellations made 30+ days before departure receive a 50% refund (excluding deposit). Cancellations within 30 days are non-refundable. We strongly recommend purchasing comprehensive travel insurance.</p>
            <p><strong className="text-foreground">3. Travel Insurance:</strong> All trekkers must have valid travel insurance covering high-altitude trekking (minimum coverage $100,000 USD) including emergency helicopter evacuation. Proof of insurance is required before departure.</p>
            <p><strong className="text-foreground">4. Health & Fitness:</strong> Trekkers are responsible for assessing their own fitness levels. Our guides reserve the right to modify itineraries or halt treks if safety is compromised due to weather, health, or other unforeseen circumstances.</p>
            <p><strong className="text-foreground">5. Itinerary Changes:</strong> While we make every effort to follow the published itinerary, routes may be altered due to weather, trail conditions, or safety concerns. No refunds are provided for itinerary modifications made for safety reasons.</p>
            <p><strong className="text-foreground">6. Liability:</strong> Himalayan Sync Treks acts as a licensed trekking operator (TAAN & NMA). We take all reasonable precautions but are not liable for loss, injury, or damage arising from circumstances beyond our control including natural disasters, political unrest, or personal health conditions.</p>
            <p><strong className="text-foreground">7. Governing Law:</strong> These terms are governed by the laws of Nepal. Any disputes shall be resolved through arbitration in Kathmandu, Nepal.</p>
          </div>
        </div>

        {/* Privacy Policy */}
        <div className="bg-card rounded-2xl border border-border p-8 md:p-12 shadow-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-display text-2xl font-bold text-foreground">Privacy Policy</h3>
          </div>
          <div className="space-y-4 font-body text-sm text-muted-foreground leading-relaxed">
            <p><strong className="text-foreground">Information We Collect:</strong> We collect personal information you voluntarily provide including name, email, phone number, and travel preferences when you make a booking inquiry, subscribe to our newsletter, or contact us.</p>
            <p><strong className="text-foreground">How We Use Your Information:</strong> Your data is used solely to process bookings, communicate trek details, send relevant travel updates, and improve our services. We never sell or share your personal information with unrelated third parties.</p>
            <p><strong className="text-foreground">Data Security:</strong> We implement industry-standard security measures to protect your personal information. All payment processing is handled through secure, PCI-compliant third-party providers (Stripe, PayPal).</p>
            <p><strong className="text-foreground">Cookies:</strong> Our website uses essential cookies to ensure proper functionality and analytics cookies to understand how visitors interact with our site. You can disable cookies in your browser settings.</p>
            <p><strong className="text-foreground">Third-Party Services:</strong> We use WhatsApp for communication, Google Maps for location services, and secure payment gateways. These services have their own privacy policies which we encourage you to review.</p>
            <p><strong className="text-foreground">Your Rights:</strong> You may request access to, correction of, or deletion of your personal data at any time by contacting us at himalayansynctreks@gmail.com.</p>
            <p><strong className="text-foreground">Contact:</strong> For privacy-related inquiries, email us at himalayansynctreks@gmail.com or call +977 980-8775138.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LegalSection;
