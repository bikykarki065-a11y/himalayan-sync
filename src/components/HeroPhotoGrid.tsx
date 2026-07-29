import { Camera } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  images: string[]; // exactly 5 (caller pads/falls back)
  onOpen: (idx: number) => void;
  onSeeAll: () => void;
  alt: string;
}

/** Graceful fallback stock photos when a gallery image fails to load. */
const FALLBACK = [
  "https://images.unsplash.com/photo-1544015759-62b1cb0fbf1c?w=1600&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1486911278844-a81c5267e227?w=1600&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1516575150278-77136aed6920?w=1600&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&q=80&auto=format&fit=crop",
];

/**
 * Premium asymmetric 5-photo hero grid.
 * Left: 1 large feature image (cols-span-2).
 * Right: 2x2 grid of 4 supporting images.
 * Top-right slot shows a "See all photos" overlay button.
 */
export default function HeroPhotoGrid({ images, onOpen, onSeeAll, alt }: Props) {
  const [main, ...rest] = images;
  const grid = [...rest, "", "", "", ""].slice(0, 4);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3 h-[420px] md:h-[520px] lg:h-[560px] rounded-2xl overflow-hidden"
    >
      {/* Main feature */}
      <button
        type="button"
        onClick={() => onOpen(0)}
        className="group relative h-full overflow-hidden bg-muted"
        aria-label={`${alt} — open photo 1`}
      >
        {main ? (
          <img
            src={main}
            alt={`${alt} main`}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="eager"
            fetchPriority="high"
            onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK[0]; }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-muted to-muted/60" />
        )}
      </button>

      {/* 2x2 grid */}
      <div className="grid grid-cols-2 grid-rows-2 gap-2 md:gap-3 h-full">
        {grid.map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onOpen(i + 1)}
            className="group relative overflow-hidden bg-muted"
            aria-label={`${alt} — open photo ${i + 2}`}
          >
            {src ? (
              <img
                src={src}
                alt={`${alt} ${i + 2}`}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK[(i + 1) % FALLBACK.length]; }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-muted to-muted/60" />
            )}

            {/* See all photos overlay on the bottom-right tile (i === 3) */}
            {i === 3 && (
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  onSeeAll();
                }}
                className="absolute bottom-3 right-3 inline-flex items-center gap-2 bg-background/80 hover:bg-background text-foreground text-xs md:text-sm font-body font-semibold px-3.5 py-2 rounded-full backdrop-blur-md shadow-md transition-all hover:scale-105"
              >
                <Camera className="h-3.5 w-3.5" />
                See all photos
              </span>
            )}

          </button>
        ))}
      </div>
    </motion.div>
  );
}
