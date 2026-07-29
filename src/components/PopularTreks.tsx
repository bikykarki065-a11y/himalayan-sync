import { Link } from "react-router-dom";
import TrekCard from "./TrekCard";
import trekEverest from "@/assets/trek-everest.jpg";
import trekAnnapurna from "@/assets/trek-annapurna.jpg";
import trekLangtang from "@/assets/trek-langtang.jpg";
import trekManaslu from "@/assets/trek-manaslu.jpg";
import trekMustang from "@/assets/trek-mustang.jpg";
import trekMardi from "@/assets/trek-mardi.jpg";

const treks = [
  { image: trekEverest, title: "Everest Base Camp Trek", slug: "everest-base-camp", region: "Khumbu, Solukhumbu", days: 14, difficulty: "Challenging" as const, price: 1499, rating: 4.9, bestSeason: "Mar–May" },
  { image: trekAnnapurna, title: "Annapurna Circuit", slug: "annapurna-circuit", region: "Annapurna, Gandaki", days: 18, difficulty: "Moderate" as const, price: 1299, rating: 4.8, bestSeason: "Oct–Nov" },
  { image: trekLangtang, title: "Langtang Valley Trek", slug: "langtang-valley", region: "Langtang, Rasuwa", days: 10, difficulty: "Moderate" as const, price: 899, rating: 4.7, bestSeason: "Mar–May" },
  { image: trekManaslu, title: "Manaslu Circuit Trek", slug: "manaslu-circuit", region: "Manaslu, Gorkha", days: 16, difficulty: "Strenuous" as const, price: 1699, rating: 4.9, bestSeason: "Sep–Nov" },
  { image: trekMustang, title: "Upper Mustang Trek", slug: "upper-mustang", region: "Mustang, Lo Manthang", days: 12, difficulty: "Moderate" as const, price: 1899, rating: 4.8, bestSeason: "Jun–Sep" },
  { image: trekMardi, title: "Mardi Himal Trek", slug: "mardi-himal", region: "Annapurna, Kaski", days: 7, difficulty: "Easy" as const, price: 649, rating: 4.6, bestSeason: "Oct–Dec" },
  { image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1100&q=80", title: "Gokyo Lakes Trek", slug: "gokyo-lakes", region: "Khumbu, Solukhumbu", days: 12, difficulty: "Challenging" as const, price: 1399, rating: 4.8, bestSeason: "Oct–Nov" },
  { image: "https://images.unsplash.com/photo-1585516058949-8f6b3a2fbe80?w=1100&q=80", title: "Poon Hill Trek", slug: "poon-hill", region: "Annapurna, Gandaki", days: 5, difficulty: "Easy" as const, price: 499, rating: 4.6, bestSeason: "Mar–May" },
  { image: "https://images.unsplash.com/photo-1605649461784-edc01e0f8c50?w=1100&q=80", title: "Kanchenjunga Base Camp", slug: "kanchenjunga-base-camp", region: "Taplejung, Eastern Nepal", days: 22, difficulty: "Strenuous" as const, price: 2199, rating: 4.9, bestSeason: "Sep–Nov" },
];

const PopularTreks = () => {
  return (
    <section id="popular-treks" className="py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="font-body text-sm uppercase tracking-[0.3em] text-accent font-medium mb-4">Our Treks</p>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">Popular Himalayan Adventures</h2>
          <p className="font-body text-lg text-muted-foreground leading-relaxed">
            Handcrafted itineraries through Nepal's most breathtaking landscapes.
            Every route is led by certified local guides who call the mountains home.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
          {treks.map((trek) => (
            <Link key={trek.slug} to={`/treks/${trek.slug}`}>
              <TrekCard {...trek} />
            </Link>
          ))}
        </div>

        <div className="text-center mt-14">
          <Link
            to="/treks"
            className="inline-flex items-center gap-2 font-body text-primary font-medium hover:text-accent transition-colors text-lg group"
          >
            View All Treks
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PopularTreks;
