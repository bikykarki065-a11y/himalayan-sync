import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, Star, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import WhatsAppButton from "@/components/WhatsAppButton";
import BookingModal from "@/components/BookingModal";
import { supabase } from "@/integrations/supabase/client";

import aboutTeam from "@/assets/about-team.jpg";
import trekLumbini from "@/assets/trek-lumbini.jpg";
import trekBhaktapur from "@/assets/trek-bhaktapur.jpg";
import trekMonastery from "@/assets/trek-monastery.jpg";
import heroImg from "@/assets/trek-ebc-hero.jpg";

const fallbackImages: Record<string, string> = {
  "lumbini-peace-tour": trekLumbini, "medieval-bhaktapur": trekBhaktapur,
  "buddhist-monastery-retreat": trekMonastery,
};

interface Tour {
  title: string; slug: string; image: string; days: number;
  price: number; rating: number; region: string; description: string;
}

const CulturalTours = () => {
  const [tours, setTours] = useState<Tour[]>([]);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingTrek, setBookingTrek] = useState("");

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("adventures")
        .select("*")
        .ilike("category", "Cultural Tours")
        .eq("is_archived", false)
        .order("rating", { ascending: false });
      if (data) {
        setTours(data.map((a) => ({
          title: a.title, slug: a.slug,
          image: a.main_image || fallbackImages[a.slug] || aboutTeam,
          days: a.duration_days, price: Number(a.price_usd),
          rating: Number(a.rating), region: a.region,
          description: a.description,
        })));
      }
    };
    fetch();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative h-[45vh] min-h-[340px] overflow-hidden">
        <img src={heroImg} alt="Cultural tours in Nepal" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/50 via-foreground/30 to-foreground/70" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            <p className="font-body text-xs uppercase tracking-[0.4em] text-accent font-semibold mb-4">Experience Nepal</p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4">Cultural Tours</h1>
            <p className="font-body text-lg text-primary-foreground/80 max-w-2xl mx-auto">
              Immerse yourself in Nepal's rich culture, ancient temples, and warm hospitality.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-6 lg:px-8">
          {tours.length === 0 ? (
            <div className="text-center py-20"><p className="font-body text-muted-foreground">Loading tours...</p></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {tours.map((tour, i) => (
                <motion.div
                  key={tour.slug}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="group bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-elevated transition-all duration-500 hover:-translate-y-1"
                >
                  <Link to={`/treks/${tour.slug}`} className="relative h-56 overflow-hidden block">
                    <img src={tour.image} alt={tour.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                  </Link>
                  <div className="p-6">
                    <h3 className="font-display text-xl font-semibold text-foreground mb-2">{tour.title}</h3>
                    <p className="font-body text-sm text-muted-foreground mb-4 line-clamp-2">{tour.description}</p>
                    <div className="flex items-end justify-between pt-4 border-t border-border">
                      <div>
                        <span className="font-body text-xs text-muted-foreground">{tour.days} Days · From</span>
                        <p className="font-display text-2xl font-bold text-primary">${tour.price}</p>
                      </div>
                      <Button onClick={() => { setBookingTrek(tour.title); setBookingOpen(true); }} className="bg-accent text-accent-foreground hover:bg-accent/90 font-body text-sm rounded-full px-6">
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
      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} preselectedTrek={bookingTrek} />
    </div>
  );
};

export default CulturalTours;
