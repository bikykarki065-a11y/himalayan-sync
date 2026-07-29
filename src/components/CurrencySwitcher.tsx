import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const currencies = [
  { code: "USD", symbol: "$", label: "USD" },
  { code: "EUR", symbol: "€", label: "EUR" },
  { code: "NPR", symbol: "रू", label: "NPR" },
];

interface CurrencySwitcherProps {
  scrolled?: boolean;
}

const CurrencySwitcher = ({ scrolled }: CurrencySwitcherProps) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(currencies[0]);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1 font-body text-xs font-semibold tracking-wide px-3 py-1.5 rounded-full border transition-colors ${
          scrolled
            ? "border-border text-foreground/70 hover:text-foreground"
            : "border-primary-foreground/20 text-primary-foreground/70 hover:text-primary-foreground"
        }`}
      >
        {selected.symbol} {selected.code}
        <ChevronDown className="h-3 w-3" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="absolute top-full right-0 mt-2 bg-card rounded-lg shadow-elevated border border-border overflow-hidden z-50 min-w-[100px]"
            >
              {currencies.map((c) => (
                <button
                  key={c.code}
                  onClick={() => { setSelected(c); setOpen(false); }}
                  className={`w-full px-4 py-2.5 text-left font-body text-sm transition-colors hover:bg-muted ${
                    selected.code === c.code ? "text-accent font-semibold" : "text-foreground"
                  }`}
                >
                  {c.symbol} {c.code}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CurrencySwitcher;
