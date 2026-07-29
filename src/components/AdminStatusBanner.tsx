import { AlertTriangle, Lock, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type Variant = "error" | "access" | "loading" | "empty";

interface AdminStatusBannerProps {
  variant: Variant;
  title: string;
  message?: string;
  onRetry?: () => void;
}

const variantStyles: Record<
  Variant,
  { wrap: string; icon: React.ReactNode; iconWrap: string }
> = {
  error: {
    wrap: "border-destructive/40 bg-destructive/10",
    icon: <AlertTriangle className="h-5 w-5" />,
    iconWrap: "text-destructive bg-destructive/15",
  },
  access: {
    wrap: "border-amber-500/40 bg-amber-500/10",
    icon: <Lock className="h-5 w-5" />,
    iconWrap: "text-amber-400 bg-amber-500/15",
  },
  loading: {
    wrap: "border-white/10 bg-white/[0.03]",
    icon: <Loader2 className="h-5 w-5 animate-spin" />,
    iconWrap: "text-accent bg-accent/10",
  },
  empty: {
    wrap: "border-white/10 bg-white/[0.02]",
    icon: <AlertTriangle className="h-5 w-5" />,
    iconWrap: "text-gray-400 bg-white/5",
  },
};

const AdminStatusBanner = ({ variant, title, message, onRetry }: AdminStatusBannerProps) => {
  const s = variantStyles[variant];
  return (
    <div className={`mb-6 rounded-2xl border ${s.wrap} p-4 flex items-start gap-4`}>
      <div className={`flex-shrink-0 h-10 w-10 rounded-xl flex items-center justify-center ${s.iconWrap}`}>
        {s.icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-foreground">{title}</p>
        {message && <p className="text-sm text-muted-foreground mt-0.5">{message}</p>}
      </div>
      {onRetry && variant !== "loading" && (
        <Button
          onClick={onRetry}
          size="sm"
          variant="outline"
          className="flex-shrink-0 border-white/20 hover:bg-white/10 gap-2"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </Button>
      )}
    </div>
  );
};

export default AdminStatusBanner;
