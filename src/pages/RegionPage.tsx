import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, Mountain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { regionBySlug, tripBySlug } from "@/data/tripCatalog";

const RegionPage = () => {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const region = regionBySlug(slug);

  if (!region) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
        <h1 className="text-2xl font-bold mb-2">Region not found</h1>
        <Button onClick={() => navigate("/treks")}>Browse all treks</Button>
      </div>
    );
  }

  const trips = region.trips.map(tripBySlug).filter(Boolean) as NonNullable<ReturnType<typeof tripBySlug>>[];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="relative bg-gradient-to-br from-sky-900 via-slate-900 to-slate-950 pt-32 pb-20">
        <div className="container mx-auto px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Badge className="bg-white/10 text-white border-white/20 mb-4">
              <MapPin className="h-3 w-3 mr-1" /> {region.name}
            </Badge>
            <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight mb-3">
              {region.name}
            </h1>
            <p className="font-display text-xl text-emerald-300 mb-4">{region.tagline}</p>
            <p className="text-lg text-white/70 max-w-2xl">{region.description}</p>
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto px-6 lg:px-8 py-16">
        <h2 className="font-display text-2xl font-bold mb-8">Trips in {region.name}</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((t) => (
            <Link
              key={t.slug}
              to={`/trips/${t.slug}`}
              className="group block bg-white/5 hover:bg-white/[0.08] border border-white/10 rounded-2xl p-6 transition-all"
            >
              <Mountain className="h-6 w-6 text-emerald-300 mb-4" />
              <h3 className="font-display text-xl font-bold mb-2 group-hover:text-emerald-300 transition-colors">
                {t.title}
              </h3>
              <p className="text-sm text-white/60 mb-4 line-clamp-2">{t.summary}</p>
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/50">{t.days} days · {t.difficulty}</span>
                <span className="text-emerald-300 font-semibold">
                  From ${t.priceFromUSD?.toLocaleString()}
                </span>
              </div>
              <div className="mt-4 flex items-center text-sm text-emerald-300 opacity-0 group-hover:opacity-100 transition-opacity">
                View trip <ArrowRight className="h-4 w-4 ml-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <WhatsAppButton />
      <Footer />
    </div>
  );
};

export default RegionPage;
