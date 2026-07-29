import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export interface LightboxItem {
  src: string;
  title?: string | null;
  caption?: string | null;
}

interface Props {
  items: LightboxItem[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

/**
 * Full-screen image lightbox — same interaction model as the trek photo gallery.
 * Defensive by design: renders nothing when the index or source is missing.
 */
const Lightbox = ({ items, index, onClose, onNavigate }: Props) => {
  const count = items?.length ?? 0;
  const active = index !== null && index >= 0 ? items?.[index] : undefined;

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && count > 1) onNavigate(((index ?? 0) + 1) % count);
      if (e.key === "ArrowLeft" && count > 1) onNavigate(((index ?? 0) - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [index, count, onClose, onNavigate]);

  if (index === null || !active?.src || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-foreground/95 backdrop-blur-sm flex items-center justify-center p-4 md:p-10"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={active?.title ?? "Document viewer"}
    >
      <button
        onClick={onClose}
        aria-label="Close viewer"
        className="absolute top-4 right-4 h-11 w-11 rounded-full bg-background/15 hover:bg-background/25 text-background flex items-center justify-center transition-colors"
      >
        <X className="h-5 w-5" />
      </button>

      {count > 1 && (
        <>
          <button
            aria-label="Previous"
            onClick={(e) => { e.stopPropagation(); onNavigate((index - 1 + count) % count); }}
            className="absolute left-3 md:left-6 h-11 w-11 rounded-full bg-background/15 hover:bg-background/25 text-background flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            aria-label="Next"
            onClick={(e) => { e.stopPropagation(); onNavigate((index + 1) % count); }}
            className="absolute right-3 md:right-6 h-11 w-11 rounded-full bg-background/15 hover:bg-background/25 text-background flex items-center justify-center transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <figure className="max-w-6xl w-full" onClick={(e) => e.stopPropagation()}>
        <img
          src={active.src}
          alt={active?.title ?? "Document"}
          className="w-full max-h-[80vh] object-contain rounded-xl bg-background/5"
        />
        {(active?.title || active?.caption) && (
          <figcaption className="mt-4 text-center">
            {active?.title && <p className="font-display text-background text-base md:text-lg font-semibold">{active.title}</p>}
            {active?.caption && <p className="font-body text-background/70 text-sm mt-1">{active.caption}</p>}
          </figcaption>
        )}
        {count > 1 && (
          <p className="mt-3 text-center text-xs uppercase tracking-widest text-background/50">
            {index + 1} / {count}
          </p>
        )}
      </figure>
    </div>,
    document.body,
  );
};

export default Lightbox;
