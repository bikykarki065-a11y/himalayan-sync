import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, TrendingUp, Star, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import WhatsAppButton from "@/components/WhatsAppButton";
import BookingModal from "@/components/BookingModal";
import { supabase } from "@/integrations/supabase/client";

import trekEverest from "@/assets/trek-everest.jpg";
import trekIslandPeak from "@/assets/trek-island-peak.jpg";
import trekMeraPeak from "@/assets/trek-mera-peak.jpg";
import trekLobuche from "@/assets/trek-lobuche.jpg";
import trekYalaPeak from "@/assets/trek-yala-peak.jpg";
import heroImg from "@/assets/trek-ebc-hero.jpg";

const fallbackImages: Record<string, string> = {
  "island-peak": trekIslandPeak, "mera-peak": trekMeraPeak,
  "lobuche-east": trekLobuche, "yala-peak": trekYalaPeak,
};

interface Peak {
  title: string; slug: string; image: string; days: number;
  price: number; difficulty: string; rating: number; maxAltitude: string;
  region: string; description: string;
}

const PeakClimbing = () => {
  const [peaks, setPeaks] = useState<Peak[]>([]);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingTrek, setBookingTrek] = useState("");
  const [bookingPrice, setBookingPrice] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("adventures")
        .select("*")
        .ilike("category", "Peak Climbing")
        .eq("is_archived", false)
        .order("rating", { ascending: false });
      if (data) {
        setPeaks(data.map((a) => ({
          title: a.title, slug: a.slug,
          image: a.main_image || fallbackImages[a.slug] || trekEverest,
          days: a.duration_days, price: Number(a.price_usd),
          difficulty: a.difficulty, rating: Number(a.rating),
          maxAltitude: a.max_altitude, region: a.region,
          description: a.description,
        })));
      }
    };
    fetch();
  }, []);

  const openBooking = (title: string, price: number) => {
    setBookingTrek(title);
    setBookingPrice(price);
    setBookingOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative h-[45vh] min-h-[340px] overflow-hidden">
        <img src={heroImg} alt="Peak climbing in Nepal" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/50 via-foreground/30 to-foreground/70" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <p className="font-body text-xs uppercase tracking-[0.4em] text-accent font-semibold mb-4">Expedition</p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4">Peak Climbing</h1>
            <p className="font-body text-lg text-primary-foreground/80 max-w-2xl mx-auto">
              Push your limits with guided expeditions to Nepal's iconic climbing peaks.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Grid */}
      <section className="py-16">
        <div className="container mx-auto px-6 lg:px-8">
          {peaks.length === 0 ? (
            <div className="text-center py-20">
              <p className="font-body text-muted-foreground">Loading peak expeditions...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {peaks.map((peak, i) => (
                <motion.div
                  key={peak.slug}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="group bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-elevated transition-all duration-500 hover:-translate-y-1"
                >
                  <Link to={`/treks/${peak.slug}`} className="relative h-64 overflow-hidden block">
                    <img src={peak.image} alt={peak.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
                    <div className="absolute top-4 right-4 flex items-center gap-1 bg-foreground/60 backdrop-blur-sm rounded-full px-3 py-1">
                      <Star className="h-3.5 w-3.5 text-accent fill-accent" />
                      <span className="text-primary-foreground text-sm font-body font-medium">{peak.rating}</span>
                    </div>
                    <div className="absolute bottom-4 left-4">
                      <Badge className="bg-accent/90 text-accent-foreground font-body text-xs">{peak.difficulty}</Badge>
                    </div>
                  </Link>
                  <div className="p-6">
                    <div className="flex items-center gap-1.5 text-muted-foreground mb-1">
                      <MapPin className="h-3.5 w-3.5" />
                      <span className="font-body text-xs uppercase tracking-wider">{peak.region}</span>
                    </div>
                    <Link to={`/treks/${peak.slug}`}>
                      <h3 className="font-display text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">{peak.title}</h3>
                    </Link>
                    <p className="font-body text-sm text-muted-foreground line-clamp-2 mb-4">{peak.description}</p>
                    <div className="flex items-center gap-4 text-muted-foreground mb-4">
                      <span className="flex items-center gap-1 font-body text-sm"><Clock className="h-4 w-4" />{peak.days} Days</span>
                      <span className="flex items-center gap-1 font-body text-sm"><TrendingUp className="h-4 w-4" />{peak.maxAltitude}</span>
                    </div>
                    <div className="flex items-end justify-between pt-4 border-t border-border">
                      <div>
                        <span className="font-body text-xs text-muted-foreground">From</span>
                        <p className="font-display text-2xl font-bold text-primary">${peak.price}</p>
                      </div>
                      <Button onClick={() => openBooking(peak.title, peak.price)} className="bg-accent text-accent-foreground hover:bg-accent/90 font-body text-sm rounded-full px-6">
                        Book Now
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Newsletter />
      <Footer />
      <WhatsAppButton />
      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} preselectedTrek={bookingTrek} trekPrice={bookingPrice} />
    </div>
  );
};

export default PeakClimbing;
