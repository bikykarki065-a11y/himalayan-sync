import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Shield, FileText, Lock, ArrowRight } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  section?: "terms" | "privacy" | "waiver";
}

const LegalModal = ({ isOpen, onClose, section }: LegalModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className="fixed inset-0 z-[70] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative w-full max-w-3xl max-h-[85vh] bg-white rounded-2xl border border-border shadow-2xl z-10 overflow-hidden text-slate-900"
            initial={{ scale: 0.9, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 30 }}
          >
            <div className="sticky top-0 bg-slate-900 text-white px-6 sm:px-8 py-5 z-10 flex items-center justify-between">
              <h3 className="font-display text-lg sm:text-xl font-bold">Terms, Privacy &amp; Policies</h3>
              <button onClick={onClose} className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            <ScrollArea className="h-[calc(85vh-80px)]">
              <div className="px-6 sm:px-8 py-8 space-y-8">

                {/* Terms */}
                <div id="modal-terms" className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                        <FileText className="h-4 w-4 text-blue-600" />
                      </div>
                      <h4 className="font-display text-lg font-bold text-slate-900">Terms &amp; Conditions</h4>
                    </div>
                    <Link
                      to="/terms-and-conditions"
                      onClick={onClose}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      Full Page <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <div className="space-y-2.5 font-body text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <p><strong className="text-slate-900">1. Booking &amp; Deposits:</strong> 20% non-refundable deposit for Nepal trips; 30% non-refundable deposit for Bhutan, Tibet &amp; India trips.</p>
                    <p><strong className="text-slate-900">2. Cancellation Policy:</strong> Nepal trips: 20+ days notice forfeits 20% deposit; less than 20 days is non-refundable. Bhutan/Tibet/India: 30+ days forfeits 30% deposit; less than 30 days is non-refundable.</p>
                    <p><strong className="text-slate-900">3. Rescheduling:</strong> Nepal trips include one free reschedule at least 20 days prior (deposit acts as lifetime credit). Bhutan/Tibet/India trips require 30 days notice with a $500 fee.</p>
                    <p><strong className="text-slate-900">4. Travel Insurance:</strong> Comprehensive insurance covering high-altitude helicopter rescue is mandatory.</p>
                  </div>
                </div>

                <div className="border-t border-slate-200" />

                {/* Privacy */}
                <div id="modal-privacy" className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                        <Shield className="h-4 w-4 text-emerald-600" />
                      </div>
                      <h4 className="font-display text-lg font-bold text-slate-900">Privacy Policy</h4>
                    </div>
                    <Link
                      to="/privacy-policy"
                      onClick={onClose}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      Full Page <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <div className="space-y-2.5 font-body text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <p><strong className="text-slate-900">Information We Collect:</strong> Name, contact details, passport copies, photos, health disclosures, and payment records for travel permits and bookings.</p>
                    <p><strong className="text-slate-900">Data Use &amp; Protection:</strong> Used strictly for permits, flights, hotels, and emergency rescue. Never sold or traded. Encrypted storage.</p>
                    <p><strong className="text-slate-900">Contact:</strong> Reach our Data Protection Officer at info@himalayansync.com.</p>
                  </div>
                </div>

                <div className="border-t border-slate-200" />

                {/* Waiver */}
                <div id="modal-waiver" className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-rose-100 flex items-center justify-center">
                        <Lock className="h-4 w-4 text-rose-600" />
                      </div>
                      <h4 className="font-display text-lg font-bold text-slate-900">Liability Waiver</h4>
                    </div>
                    <Link
                      to="/liability-waiver"
                      onClick={onClose}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      View &amp; Print <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <p className="font-body text-xs sm:text-sm text-slate-600 leading-relaxed">
                    All participants must sign the Participant Liability Waiver acknowledging high-altitude risks, medical readiness, and travel insurance obligations before trek commencement.
                  </p>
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
