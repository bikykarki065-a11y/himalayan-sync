import { Link } from "react-router-dom";
import { trips as catalogTrips } from "@/data/tripCatalog";

const countFor = (pred: (t: (typeof catalogTrips)[number]) => boolean) =>
  catalogTrips.filter(pred).length;

const lands = [
  {
    name: "Nepal",
    trips: `${countFor((t) => t.category !== "bhutan" && t.category !== "tibet" && t.category !== "india")} Trips`,
    img: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1100&q=80",
    to: "/treks/region/nepal",
    alt: "Mount Everest framed by prayer flags and a white stupa",
  },
  {
    name: "Bhutan",
    trips: `${countFor((t) => t.category === "bhutan")} Trips`,
    img: "https://images.unsplash.com/photo-1553856622-d1b352e9a211?w=1100&q=80",
    to: "/treks/region/bhutan",
    alt: "Taktsang Tiger's Nest monastery on a Bhutanese cliff",
  },
  {
    name: "Tibet",
    trips: `${countFor((t) => t.category === "tibet")} Trips`,
    img: "https://images.unsplash.com/photo-1605649461784-edc01e0f8c50?w=1100&q=80",
    to: "/treks/region/tibet",
    alt: "Potala Palace across the Lhasa valley",
  },
  {
    name: "India",
    trips: `${countFor((t) => t.category === "india")} Trips`,
    img: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1100&q=80",
    to: "/treks/region/india",
    alt: "Snow-capped Indian Himalaya in Ladakh",
  },
];

const JourneyToHimalayanLands = () => {
  return (
    <section className="py-20 lg:py-28 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
            Journey to the <span className="italic font-medium">Himalayan Lands</span>
          </h2>
          <div className="h-1 w-16 bg-accent rounded-full mt-5 mx-auto" />
          <p className="font-body text-muted-foreground mt-5 leading-relaxed">
            Unveiling Hidden Wonders: Nepal, Bhutan, Tibet, India and Beyond — Inspire Your Journey!
          </p>
        </div>

        <div className="flex flex-row overflow-x-auto scrollbar-none snap-x snap-mandatory gap-4 px-4 -mx-4 md:mx-0 md:px-0 md:overflow-visible md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-6">
          {lands.map((l) => (
            <Link
              key={l.name}
              to={l.to}
              className="group relative rounded-2xl overflow-hidden block aspect-[3/4] border border-border hover:border-accent transition-colors flex-shrink-0 w-[80vw] sm:w-[320px] snap-center md:w-auto md:flex-shrink"
            >
              <img
                src={l.img}
                alt={l.alt}
                loading="lazy"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1486911278844-a81c5267e227?w=1100&q=80";
                }}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 duration-300 transition-transform"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/20" />
              <div className="relative z-10 h-full w-full flex flex-col items-center justify-center text-center px-4">
                <span className="bg-accent text-accent-foreground text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3 shadow-md">
                  {l.trips}
                </span>
                <h3 className="font-display text-4xl md:text-5xl font-bold text-white drop-shadow-lg">
                  {l.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default JourneyToHimalayanLands;
