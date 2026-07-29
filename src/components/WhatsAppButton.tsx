import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface WhatsAppButtonProps {
  trekName?: string;
  trekPrice?: number;
}

const WhatsAppButton = ({ trekName, trekPrice }: WhatsAppButtonProps) => {
  const [showOptions, setShowOptions] = useState(false);
  const currentYear = new Date().getFullYear();

  const bookingMessage = trekName && trekPrice
    ? `Namaste Himalayan Sync! I am viewing the ${trekName} ($${trekPrice}). I would like to check availability for ${currentYear}.`
    : "Hi! I'm interested in booking a trek with Himalayan Sync Treks.";

  const supportMessage = "Hi! I need some information about Himalayan Sync Treks.";

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {showOptions && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-16 right-0 bg-card rounded-xl shadow-elevated border border-border overflow-hidden w-64 mb-2"
          >
            <div className="p-3 border-b border-border">
              <p className="font-body text-sm font-semibold text-foreground">Chat with us</p>
            </div>
            <a
              href={`https://wa.me/9779808775138?text=${encodeURIComponent(bookingMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-[#25D366] flex items-center justify-center shrink-0">
                <MessageCircle className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="font-body text-sm font-medium text-foreground">Bookings & Sales</p>
                <p className="font-body text-xs text-muted-foreground">+977 980-8775138</p>
              </div>
            </a>
            <a
              href={`https://wa.me/9779700980135?text=${encodeURIComponent(supportMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors border-t border-border"
            >
              <div className="w-9 h-9 rounded-full bg-[#25D366] flex items-center justify-center shrink-0">
                <MessageCircle className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="font-body text-sm font-medium text-foreground">Support & Info</p>
                <p className="font-body text-xs text-muted-foreground">+977 970-0980135</p>
              </div>
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setShowOptions(!showOptions)}
        className="bg-[#25D366] hover:bg-[#20bd5a] text-white p-4 rounded-full shadow-elevated transition-all hover:scale-110 group"
        aria-label="Chat on WhatsApp"
      >
        {showOptions ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
};

export default WhatsAppButton;
