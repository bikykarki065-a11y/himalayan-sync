import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface StickyBookingBarProps {
  price: number;
  title: string;
  slug?: string;
  paymentLink?: string | null;
  onFallbackClick?: () => void;
}

const StickyBookingBar = ({ price, title, slug, onFallbackClick }: StickyBookingBarProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (slug) navigate(`/checkout/${slug}`);
    else onFallbackClick?.();
  };

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 25 }}
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur-xl border-t border-border shadow-2xl"
      role="region"
      aria-label={`Book ${title}`}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex flex-col leading-tight">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">From</span>
          <span className="text-xl font-bold text-foreground">
            ${Number(price).toLocaleString()}
            <span className="text-xs font-normal text-muted-foreground ml-1">/ person</span>
          </span>
        </div>
        <Button
          onClick={handleClick}
          className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-full px-6 py-5 font-medium shadow-elevated"
        >
          Book Now
        </Button>
      </div>
    </motion.div>
  );
};

export default StickyBookingBar;
