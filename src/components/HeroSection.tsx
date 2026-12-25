import { useEffect, useState } from "react";
import { ArrowDown, Play, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import heroImage from "@/assets/hero-mountains.jpg";
import BookingModal from "@/components/BookingModal";

const HERO_OVERRIDE_KEY = "site_hero_media_v1";

type HeroOverride = { type: "image" | "video"; url: string } | null;

const readHeroOverride = (): HeroOverride => {
  try {
    const raw = localStorage.getItem(HERO_OVERRIDE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.url && (parsed.type === "image" || parsed.type === "video")) return parsed;
  } catch { /* noop */ }
  return null;
};

const HeroSection = () => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [override, setOverride] = useState<HeroOverride>(() => readHeroOverride());

  const activeImage = override?.type === "image" ? override.url : heroImage;
  const activeVideo = override?.type === "video" ? override.url : null;

  useEffect(() => {
    if (activeVideo) { setImageLoaded(true); return; }
    const img = new Image();
    img.src = activeImage;
    img.onload = () => setImageLoaded(true);
  }, [activeImage, activeVideo]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === HERO_OVERRIDE_KEY) setOverride(readHeroOverride());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const scrollToTreks = () => {
    const el = document.getElementById("popular-treks");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative h-[70svh] md:h-[82svh] lg:h-[calc(100svh-5rem)] min-h-[460px] md:min-h-[600px] lg:min-h-[660px] max-h-[1100px] overflow-hidden">
      {/* Background Image with Ken Burns */}
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.15 }}
        animate={{ scale: imageLoaded ? 1 : 1.15 }}
        transition={{ duration: 12, ease: "linear" }}
      >
        {activeVideo ? (
          <video
            src={activeVideo}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={activeImage}
            alt="Himalayan mountain range at golden hour with prayer flags along a trekking trail"
            className={`w-full h-full object-cover transition-opacity duration-1000 ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
            width={1920}
            height={1080}
            fetchPriority="high"
          />
        )}
      </motion.div>

      {/* Multi-layer overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-foreground/50 via-foreground/20 to-foreground/70" />
      <div className="absolute inset-0 bg-gradient-to-r from-foreground/30 via-transparent to-foreground/20" />
      <div className="absolute inset-0" style={{
        background: "radial-gradient(ellipse at center, transparent 40%, hsla(215, 28%, 10%, 0.4) 100%)"
      }} />

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6 pb-12">
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8"
        >
          <span className="inline-flex items-center gap-2 font-body text-xs uppercase tracking-[0.4em] text-accent bg-accent/10 backdrop-blur-sm border border-accent/20 rounded-full px-5 py-2.5 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            Nepal's Premier Trekking Experience
          </span>
        </motion.div>

        {/* Main Headline */}
        <div className="overflow-hidden mb-4">
          <motion.h1
            className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.5rem] font-bold text-primary-foreground leading-[0.92] tracking-tight"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            Sync with the
          </motion.h1>
        </div>
        <div className="overflow-hidden mb-8">
          <motion.h1
            className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.5rem] font-medium text-primary-foreground leading-[0.92] tracking-tight italic"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.9, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            Himalayas
          </motion.h1>
        </div>

        {/* Subtitle */}
        <motion.p
          className="font-body text-base sm:text-lg md:text-xl text-primary-foreground/75 max-w-xl lg:max-w-2xl mb-12 leading-relaxed font-light"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
        >
          Discover authentic Himalayan adventures with local expert guides.
          Small groups, big mountains, unforgettable journeys.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1 }}
        >
          <Button
            onClick={() => setBookingOpen(true)}
            className="bg-accent text-accent-foreground hover:bg-accent/90 font-body text-base px-9 py-6 rounded-full shadow-elevated hover:shadow-xl transition-all duration-300 hover:scale-[1.03] group"
          >
            Book Your Trek
            <motion.span
              className="inline-block ml-1"
              animate={{ x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            >
              →
            </motion.span>
          </Button>
          <Button
            onClick={scrollToTreks}
            variant="outline"
            className="border-primary-foreground/25 text-primary-foreground hover:bg-primary-foreground/10 font-body text-base px-9 py-6 rounded-full backdrop-blur-md transition-all duration-300 hover:border-primary-foreground/40 group"
          >
            <Play className="h-4 w-4 mr-1 transition-transform group-hover:scale-110" />
            Explore Treks
          </Button>
        </motion.div>

        {/* WhatsApp quick line */}
        <motion.a
          href="https://wa.me/9779808775138?text=Hi!%20I'm%20interested%20in%20trekking%20with%20Himalayan%20Sync%20Treks."
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 font-body text-sm text-primary-foreground/60 hover:text-accent transition-colors"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
        >
          <Phone className="h-3.5 w-3.5" />
          WhatsApp: +977 980-8775138
        </motion.a>
      </div>

      {/* Scroll Indicator */}
      <motion.button
        onClick={scrollToTreks}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 cursor-pointer group"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        aria-label="Scroll to treks"
      >
        <span className="font-body text-[10px] uppercase tracking-[0.3em] text-primary-foreground/50 group-hover:text-primary-foreground/80 transition-colors">
          Discover
        </span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <ArrowDown className="h-5 w-5 text-primary-foreground/50 group-hover:text-primary-foreground/80 transition-colors" />
        </motion.div>
      </motion.button>


      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
    </section>
  );
};

export default HeroSection;
