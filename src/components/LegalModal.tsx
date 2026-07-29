import { motion, AnimatePresence } from "framer-motion";
import { X, Shield, FileText } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  section?: "terms" | "privacy";
}

const LegalModal = ({ isOpen, onClose, section }: LegalModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className="fixed inset-0 z-[70] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative w-full max-w-3xl max-h-[85vh] bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl z-10 overflow-hidden"
            initial={{ scale: 0.9, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 30 }}
          >
            <div className="sticky top-0 bg-primary/90 backdrop-blur-md px-8 py-5 z-10 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-primary-foreground">Terms & Policies</h3>
              <button onClick={onClose} className="p-2 rounded-full text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            <ScrollArea className="h-[calc(85vh-80px)]">
              <div className="px-8 py-8 space-y-8">
                <div id="modal-terms">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-lg bg-accent/20 flex items-center justify-center"><FileText className="h-4 w-4 text-accent" /></div>
                    <h4 className="font-display text-lg font-bold text-foreground">Terms & Conditions</h4>
                  </div>
                  <div className="space-y-3 font-body text-sm text-muted-foreground leading-relaxed">
                    <p><strong className="text-foreground">1. Booking & Payment:</strong> A 25% non-refundable deposit is required to confirm your booking. The remaining balance is due 30 days before the trek start date.</p>
                    <p><strong className="text-foreground">2. Cancellation Policy:</strong> Cancellations made 30+ days before departure receive a 50% refund (excluding deposit). Cancellations within 30 days are non-refundable.</p>
                    <p><strong className="text-foreground">3. Travel Insurance:</strong> All trekkers must have valid travel insurance covering high-altitude trekking (minimum coverage $100,000 USD) including emergency helicopter evacuation.</p>
                    <p><strong className="text-foreground">4. Health & Fitness:</strong> Trekkers are responsible for assessing their own fitness levels. Our guides reserve the right to modify itineraries or halt treks if safety is compromised.</p>
                    <p><strong className="text-foreground">5. Itinerary Changes:</strong> Routes may be altered due to weather, trail conditions, or safety concerns. No refunds are provided for safety-related modifications.</p>
                    <p><strong className="text-foreground">6. Liability:</strong> Himalayan Sync Treks (TAAN & NMA licensed) takes all reasonable precautions but is not liable for circumstances beyond our control.</p>
                    <p><strong className="text-foreground">7. Governing Law:</strong> These terms are governed by the laws of Nepal.</p>
                  </div>
                </div>
                <div className="border-t border-border" />
                <div id="modal-privacy">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-lg bg-accent/20 flex items-center justify-center"><Shield className="h-4 w-4 text-accent" /></div>
                    <h4 className="font-display text-lg font-bold text-foreground">Privacy Policy</h4>
                  </div>
                  <div className="space-y-3 font-body text-sm text-muted-foreground leading-relaxed">
                    <p><strong className="text-foreground">Information We Collect:</strong> Name, email, phone number, and travel preferences when you make a booking inquiry or subscribe to our newsletter.</p>
                    <p><strong className="text-foreground">How We Use Your Information:</strong> Solely to process bookings, communicate trek details, and improve our services. We never sell your personal information.</p>
                    <p><strong className="text-foreground">Data Security:</strong> Industry-standard security measures. All payment processing through PCI-compliant providers (Stripe, PayPal).</p>
                    <p><strong className="text-foreground">Cookies:</strong> Essential and analytics cookies. Disable via browser settings.</p>
                    <p><strong className="text-foreground">Your Rights:</strong> Request access, correction, or deletion of your data at himalayansynctreks@gmail.com.</p>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LegalModal;
