import { Camera } from "lucide-react";
import { motion } from "framer-motion";
import trekEverest from "@/assets/trek-everest.jpg";
import trekEbcHero from "@/assets/trek-ebc-hero.jpg";
import trekGokyo from "@/assets/trek-gokyo.jpg";
import trekAnnapurna from "@/assets/trek-annapurna.jpg";
import trekLangtang from "@/assets/trek-langtang.jpg";

interface Props {
  images: string[]; // exactly 5 (caller pads/falls back)
  onOpen: (idx: number) => void;
  onSeeAll: () => void;
  alt: string;
}

/** Graceful fallback Himalayan photos when a gallery image fails to load. */
const FALLBACK = [trekEverest, trekEbcHero, trekGokyo, trekAnnapurna, trekLangtang];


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
      className="grid grid-cols-1 md:grid-cols-2 gap-3 h-[320px] sm:h-[420px] md:h-[500px] md:max-h-[500px] w-full max-w-full overflow-hidden rounded-2xl"
    >
      {/* Main feature */}
      <button
        type="button"
        onClick={() => onOpen(0)}
        className="group relative block w-full h-[260px] sm:h-[340px] md:h-full overflow-hidden bg-muted rounded-xl"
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

      {/* Mobile: swipeable horizontal gallery for photos 2–5 */}
      <div className="md:hidden mt-2 -mx-4 px-4 flex gap-2 overflow-x-auto snap-x snap-mandatory scrollbar-none">
        {grid.map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onOpen(i + 1)}
            className="relative shrink-0 snap-start w-[62%] h-[150px] overflow-hidden rounded-xl bg-muted"
            aria-label={`${alt} — open photo ${i + 2}`}
          >
            {src ? (
              <img
                src={src}
                alt={`${alt} ${i + 2}`}
                className="w-full h-full object-cover"
                loading="lazy"
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK[(i + 1) % FALLBACK.length]; }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-muted to-muted/60" />
            )}
            {i === 3 && (
              <span
                onClick={(e) => { e.stopPropagation(); onSeeAll(); }}
                className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 bg-background/85 text-foreground text-xs font-body font-semibold px-3 py-1.5 rounded-full backdrop-blur-md shadow-md"
              >
                <Camera className="h-3.5 w-3.5" />
                See all
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Desktop: 2x2 grid */}
      <div className="hidden md:grid grid-cols-2 grid-rows-2 gap-3 h-full">
        {grid.map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onOpen(i + 1)}
            className="group relative overflow-hidden bg-muted rounded-xl h-full w-full"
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
