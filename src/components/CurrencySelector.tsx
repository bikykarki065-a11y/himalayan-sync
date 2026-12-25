import { Globe } from "lucide-react";
import { CurrencyCode, SUPPORTED_CURRENCIES, useCurrency } from "@/contexts/CurrencyContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CurrencySelectorProps {
  variant?: "light" | "dark";
  className?: string;
}

const CurrencySelector = ({ variant = "light", className = "" }: CurrencySelectorProps) => {
  const { currency, setCurrency, isLive } = useCurrency();

  return (
    <div className={`inline-flex items-center ${className}`}>
      <Select value={currency} onValueChange={(v) => setCurrency(v as CurrencyCode)}>
        <SelectTrigger
          aria-label="Select Currency"
          className={`h-8 w-[104px] rounded-full text-xs font-semibold gap-1 px-2.5 ${
            variant === "dark"
              ? "bg-white/10 border-white/20 text-white hover:bg-white/15"
              : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
          title={isLive ? "Live exchange rate" : "Cached/offline exchange rate"}
        >
          <Globe className="h-3.5 w-3.5 shrink-0 text-accent" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="z-[60]">
          {SUPPORTED_CURRENCIES.map((c) => (
            <SelectItem key={c.code} value={c.code} className="text-xs font-medium">
              <span className="inline-flex items-center gap-1.5">
                <span>{c.flag}</span>
                <span>{c.code}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default CurrencySelector;
