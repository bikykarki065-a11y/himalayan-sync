import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Mountain } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import WhatsAppButton from "@/components/WhatsAppButton";
import TrekCard from "@/components/TrekCard";
import { supabase } from "@/integrations/supabase/client";
import trekEverest from "@/assets/trek-everest.jpg";
import trekAnnapurna from "@/assets/trek-annapurna.jpg";
import trekMustang from "@/assets/trek-mustang.jpg";
import trekLangtang from "@/assets/trek-langtang.jpg";
import aboutTeam from "@/assets/about-team.jpg";

interface Destination {
  id: string;
  name: string;
  slug: string;
  region_tag: string;
  description: string;
  image_url: string | null;
  count?: number;
}

interface Adventure {
  id: string;
  title: string;
  slug: string;
  region: string;
  duration_days: number;
  difficulty: string;
  price_usd: number;
  rating: number;
  best_season: string;
  main_image: string | null;
  category: string;
}

const fallbackImages: Record<string, string> = {
  Everest: trekEverest, Annapurna: trekAnnapurna, Mustang: trekMustang,
  Langtang: trekLangtang, Kathmandu: aboutTeam,
};

const Destinations = () => {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [selected, setSelected] = useState<Destination | null>(null);
  const [adventures, setAdventures] = useState<Adventure[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [{ data: dests }, { data: advs }] = await Promise.all([
        supabase.from("destinations").select("*").order("name"),
        supabase.from("adventures").select("id, destination_id, region_tag").eq("is_archived", false),
      ]);
      if (dests && advs) {
        const counts = advs.reduce<Record<string, number>>((acc, a) => {
          if (a.destination_id) acc[a.destination_id] = (acc[a.destination_id] || 0) + 1;
          return acc;
        }, {});
        setDestinations(dests.map((d) => ({ ...d, count: counts[d.id] || 0 })));
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!selected) return;
    const fetchAdv = async () => {
      const { data } = await supabase
        .from("adventures")
        .select("*")
        .eq("destination_id", selected.id)
        .eq("is_archived", false)
        .order("rating", { ascending: false });
      if (data) setAdventures(data as Adventure[]);
    };
    fetchAdv();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [selected]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="pt-32 pb-20 lg:pt-40 lg:pb-28">
        <div className="container mx-auto px-6 lg:px-8">
          {!selected ? (
            <>
              <motion.div
                className="text-center max-w-3xl mx-auto mb-16"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <p className="font-body text-sm uppercase tracking-[0.3em] text-accent font-medium mb-4">Explore Nepal</p>
                <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">Destinations</h1>
                <p className="font-body text-lg text-muted-foreground leading-relaxed">
                  From the roof of the world to ancient kingdoms, discover Nepal's most iconic regions.
                </p>
              </motion.div>

              {loading ? (
                <p className="text-center text-muted-foreground">Loading destinations…</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {destinations.map((dest, i) => (
                    <motion.button
                      key={dest.id}
                      onClick={() => setSelected(dest)}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="group relative block overflow-hidden rounded-2xl text-left bg-card shadow-card hover:shadow-elevated transition-all duration-500 hover:-translate-y-1"
                    >
                      <div className="relative h-64 overflow-hidden">
                        <img
                          src={dest.image_url || fallbackImages[dest.region_tag] || trekEverest}
                          alt={dest.name}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent" />
                        <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-white/15 backdrop-blur-xl border border-white/20 rounded-full px-3 py-1">
                          <Mountain className="h-3 w-3 text-primary-foreground" />
                          <span className="font-body text-xs text-primary-foreground">{dest.count} {dest.count === 1 ? "trip" : "trips"}</span>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 p-6">
                          <h3 className="font-display text-2xl font-bold text-primary-foreground mb-1">{dest.name}</h3>
                          <p className="font-body text-sm text-primary-foreground/80 line-clamp-2">{dest.description || `Adventures in the ${dest.region_tag} region.`}</p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <button
                onClick={() => setSelected(null)}
                className="inline-flex items-center gap-2 font-body text-sm text-muted-foreground hover:text-accent transition-colors mb-8"
              >
                <ArrowLeft className="h-4 w-4" /> All Destinations
              </button>
              <div className="mb-12">
                <div className="flex items-center gap-2 text-accent mb-3">
                  <MapPin className="h-4 w-4" />
                  <span className="font-body text-sm uppercase tracking-[0.25em]">{selected.region_tag} Region</span>
                </div>
                <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">{selected.name}</h1>
                <p className="font-body text-lg text-muted-foreground max-w-3xl">{selected.description}</p>
              </div>

              {adventures.length === 0 ? (
                <p className="text-center text-muted-foreground py-12">No adventures available in this region yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {adventures.map((a) => (
                    <TrekCard
                      key={a.id}
                      image={a.main_image || fallbackImages[selected.region_tag] || trekEverest}
                      title={a.title}
                      slug={a.slug}
                      region={a.region}
                      days={a.duration_days}
                      difficulty={a.difficulty as "Easy" | "Moderate" | "Challenging" | "Strenuous"}
                      price={Number(a.price_usd)}
                      rating={Number(a.rating)}
                      bestSeason={a.best_season || "Year-round"}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
      <Newsletter />
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Destinations;
