import { Link } from "react-router-dom";
import { ArrowRight, Mountain, Clock } from "lucide-react";
import { trips } from "@/data/tripCatalog";

import trekEverest from "@/assets/trek-everest.jpg";
import trekAnnapurna from "@/assets/trek-annapurna.jpg";
import trekLangtang from "@/assets/trek-langtang.jpg";
import trekManaslu from "@/assets/trek-manaslu.jpg";
import trekMustang from "@/assets/trek-mustang.jpg";
import trekGokyo from "@/assets/trek-gokyo.jpg";
import trekAbc from "@/assets/trek-abc.jpg";
import trekPoonhill from "@/assets/trek-poonhill.jpg";
import trekIslandPeak from "@/assets/trek-island-peak.jpg";
import trekMeraPeak from "@/assets/trek-mera-peak.jpg";
import trekLobuche from "@/assets/trek-lobuche.jpg";
import trekLuxuryEverest from "@/assets/trek-luxury-everest.jpg";
import trekLuxuryAnnapurna from "@/assets/trek-luxury-annapurna.jpg";
import trekMonastery from "@/assets/trek-monastery.jpg";
import trekBhaktapur from "@/assets/trek-bhaktapur.jpg";
import trekDolpo from "@/assets/trek-dolpo.jpg";
import trekMakalu from "@/assets/trek-makalu.jpg";
import trekNarphu from "@/assets/trek-narphu.jpg";
import heroMountains from "@/assets/hero-mountains.jpg";

const tripImages: Record<string, string> = {
  "everest-base-camp-trek": trekEverest,
  "everest-panorama-trek": trekEverest,
  "everest-view-heli-trek": trekLuxuryEverest,
  "luxury-everest-base-camp": trekLuxuryEverest,
  "gokyo-lake-trek": trekGokyo,
  "gokyo-renjo-la-pass-trek": trekGokyo,
  "annapurna-circuit-trek": trekAnnapurna,
  "annapurna-base-camp-trek": trekAbc,
  "annapurna-base-camp-heli-return": trekAbc,
  "ghorepani-poon-hill-trek": trekPoonhill,
  "luxury-annapurna-view": trekLuxuryAnnapurna,
  "langtang-valley-trek": trekLangtang,
  "tamang-heritage-trail": trekLangtang,
  "manaslu-circuit-trek": trekManaslu,
  "manaslu-circuit-with-tsum-valley": trekManaslu,
  "tsum-valley-trek": trekNarphu,
  "island-peak-climbing": trekIslandPeak,
  "mera-peak-climbing": trekMeraPeak,
  "lobuche-east-climbing": trekLobuche,
  "ama-dablam-expedition": trekIslandPeak,
  "bhutan-vistas-tour": trekMonastery,
  "bhutan-cultural-tour": trekMonastery,
  "druk-path-trek": trekMonastery,
  "markha-valley-trek": trekDolpo,
  "valley-of-flowers-india": trekMakalu,
  "kuari-pass-trek": trekMustang,
};

const fallbackImg = heroMountains;

// Pre-footer discovery carousel. NOT linked from the main navbar.
const RecommendedTrips = () => {
  const picks = trips
    .filter((t) => t.category === "trek" || t.category === "india" || t.category === "bhutan")
    .slice(0, 8);

  return (
    <section className="bg-secondary/30 border-t border-border">
      <div className="container mx-auto px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8 gap-6 flex-wrap">
          <div>
            <p className="font-body text-xs uppercase tracking-[0.3em] text-accent mb-2">You might also like</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">Recommended Trips</h2>
          </div>
          <Link to="/treks" className="font-body text-sm font-semibold text-accent inline-flex items-center gap-2 hover:gap-3 transition-all">
            View all journeys <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory -mx-6 px-6 lg:-mx-8 lg:px-8 scrollbar-thin">
          {picks.map((t) => (
            <Link
              key={t.slug}
              to={`/treks/${t.slug}`}
              className="group flex-shrink-0 w-[280px] sm:w-[320px] snap-start bg-card rounded-2xl overflow-hidden border border-border hover:border-accent hover:shadow-lg transition-all"
            >
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={tripImages[t.slug] || fallbackImg}
                  alt={t.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5">
                <p className="font-body text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">{t.region}</p>
                <h3 className="font-display text-lg font-semibold text-foreground mb-3 line-clamp-2 group-hover:text-accent transition-colors">
                  {t.title}
                </h3>
                <div className="flex items-center justify-between font-body text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{t.days} days</span>
                  {t.priceFromUSD && <span className="font-semibold text-foreground">From ${t.priceFromUSD}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RecommendedTrips;