import { Link } from "react-router-dom";
import { Mountain, Footprints, Tent, Bike, Compass, Snowflake, Plane, Building2, ArrowRight } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

const activities = [
  { icon: Footprints, title: "Trekking", count: "120+ trips", to: "/treks", desc: "From teahouse classics to wild remote trails.", color: "from-emerald-500/20 to-teal-700/30" },
  { icon: Mountain, title: "Peak Climbing", count: "18 peaks", to: "/peak-climbing", desc: "5,500m–6,500m climbs with full support.", color: "from-sky-500/20 to-indigo-700/30" },
  { icon: Tent, title: "Camping Expeditions", count: "20+ routes", to: "/treks", desc: "Off-grid bivouac journeys above the lodges.", color: "from-amber-500/20 to-orange-700/30" },
  { icon: Plane, title: "Heli Tours", count: "9 itineraries", to: "/treks", desc: "Helicopter landings at base camps & viewpoints.", color: "from-rose-500/20 to-pink-700/30" },
  { icon: Compass, title: "Cultural Tours", count: "30+ tours", to: "/cultural-tours", desc: "Kathmandu, Lumbini, Bhaktapur & beyond.", color: "from-violet-500/20 to-purple-700/30" },
  { icon: Building2, title: "Bhutan & Tibet", count: "12 journeys", to: "/treks", desc: "Cross-border Himalayan kingdoms.", color: "from-yellow-500/20 to-amber-700/30" },
  { icon: Bike, title: "Mountain Biking", count: "8 routes", to: "/treks", desc: "Annapurna foothills & Mustang single-track.", color: "from-lime-500/20 to-green-700/30" },
  { icon: Snowflake, title: "Winter Treks", count: "14 trips", to: "/treks", desc: "Snow-bound Langtang, Mardi & Khopra.", color: "from-cyan-500/20 to-blue-700/30" },
];

const ActivitiesCarousel = () => {
  return (
    <section className="py-20 lg:py-28 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-10 gap-4">
          <div>
            <p className="font-body text-sm uppercase tracking-[0.3em] text-accent font-medium mb-4">
              What we do
            </p>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
              Activities we offer
            </h2>
          </div>
          <p className="font-body text-muted-foreground max-w-md">
            Eight ways to experience the Himalayas — from teahouse treks to technical climbing and heli landings.
          </p>
        </div>

        <Carousel opts={{ align: "start", loop: false }} className="w-full">
          <CarouselContent className="-ml-4">
            {activities.map((a) => {
              const Icon = a.icon;
              return (
                <CarouselItem key={a.title} className="pl-4 basis-[78%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
                  <Link
                    to={a.to}
                    className="group block h-full rounded-2xl border border-border bg-card overflow-hidden hover:border-accent hover:-translate-y-1 transition-all"
                  >
                    <div className={`h-32 bg-gradient-to-br ${a.color} relative flex items-center justify-center`}>
                      <Icon className="h-12 w-12 text-foreground/80 group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-display text-lg font-bold text-foreground">{a.title}</h3>
                        <span className="text-xs text-accent font-body shrink-0">{a.count}</span>
                      </div>
                      <p className="font-body text-sm text-muted-foreground mb-3 line-clamp-2">{a.desc}</p>
                      <div className="flex items-center gap-1.5 text-accent font-body text-sm font-medium group-hover:gap-2.5 transition-all">
                        Explore <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </Link>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          <div className="hidden md:block">
            <CarouselPrevious className="-left-4" />
            <CarouselNext className="-right-4" />
          </div>
        </Carousel>
      </div>
    </section>
  );
};

export default ActivitiesCarousel;
