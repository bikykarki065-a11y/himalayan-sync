import { Link } from "react-router-dom";
import TrekCard from "./TrekCard";
import { getTrekCardImage } from "@/data/himalayanPhotos";

const rawTreks = [
  { title: "Everest Base Camp Trek", slug: "everest-base-camp-trek", region: "Khumbu, Solukhumbu", days: 14, difficulty: "Challenging" as const, price: 1399, rating: 4.9, bestSeason: "Mar–May" },
  { title: "Annapurna Circuit Trek", slug: "annapurna-circuit-trek", region: "Annapurna, Gandaki", days: 16, difficulty: "Moderate" as const, price: 1299, rating: 4.8, bestSeason: "Oct–Nov" },
  { title: "Gokyo Lake Trek – 13 Days", slug: "gokyo-lake-trek-13-days", region: "Khumbu, Solukhumbu", days: 13, difficulty: "Challenging" as const, price: 1390, rating: 4.8, bestSeason: "Oct–Nov" },
  { title: "Manaslu Circuit Trek", slug: "manaslu-circuit-trek", region: "Manaslu, Gorkha", days: 15, difficulty: "Strenuous" as const, price: 1590, rating: 4.9, bestSeason: "Sep–Nov" },
  { title: "Makalu Base Camp Trek – 18 Days", slug: "makalu-base-camp-trek-18-days", region: "Makalu Barun, Eastern Nepal", days: 18, difficulty: "Strenuous" as const, price: 1990, rating: 4.9, bestSeason: "Sep–Nov" },
  { title: "Kanchenjunga Base Camp Trek", slug: "kanchenjunga-base-camp-trek", region: "Taplejung, Eastern Nepal", days: 22, difficulty: "Strenuous" as const, price: 2390, rating: 4.9, bestSeason: "Sep–Nov" },
  { title: "Ghorepani Poon Hill Trek – 5 Days", slug: "ghorepani-poon-hill-trek-5-days", region: "Annapurna, Gandaki", days: 5, difficulty: "Easy" as const, price: 499, rating: 4.7, bestSeason: "Mar–May" },
  { title: "Mardi Himal Trek – 7 Days", slug: "mardi-himal-trek-7-days", region: "Annapurna, Kaski", days: 7, difficulty: "Moderate" as const, price: 699, rating: 4.8, bestSeason: "Oct–Dec" },
  { title: "Langtang Valley Trek", slug: "langtang-valley-trek", region: "Langtang, Rasuwa", days: 10, difficulty: "Moderate" as const, price: 899, rating: 4.7, bestSeason: "Mar–May" },
  { title: "Upper Mustang Trek", slug: "upper-mustang-trek", region: "Mustang, Lo Manthang", days: 16, difficulty: "Moderate" as const, price: 1899, rating: 4.8, bestSeason: "Jun–Sep" },
];

const treks = rawTreks.map((t) => ({
  ...t,
  image: getTrekCardImage(t.title, t.slug),
}));

const PopularTreks = () => {
  return (
    <section id="popular-treks" className="py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="font-body text-sm uppercase tracking-[0.3em] text-accent font-medium mb-4">Our Treks</p>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">Popular Himalayan Adventures</h2>
          <p className="font-body text-lg text-muted-foreground leading-relaxed">
            Handcrafted itineraries through Nepal&apos;s most breathtaking landscapes.
            Every route is led by experienced local guides who call the mountains home.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
          {treks.map((trek) => (
            <TrekCard key={trek.slug} {...trek} />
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
