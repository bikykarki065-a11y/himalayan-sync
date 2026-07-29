import { useEffect, useState } from "react";
import { Star, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";

type Review = {
  name: string;
  location?: string;
  date: string;
  title?: string;
  body: string;
  rating: number;
};

const tripAdvisorReviews: Review[] = [
  {
    name: "Faith Rose X",
    location: "United Kingdom",
    date: "Oct 2025",
    title: "Trek of a lifetime with Himalayan Sync",
    rating: 5,
    body: "From the very first email to the moment our plane lifted off Kathmandu, the Himalayan Sync team treated us like family. Our guide Bishal read the group perfectly — pushing us where we needed it and slowing the pace on the harder days. The lodges they chose were a step above anything we'd seen on the trail.",
  },
  {
    name: "Yi Pei Tan",
    location: "Singapore",
    date: "Sep 2025",
    title: "EBC done right",
    rating: 5,
    body: "We chose Himalayan Sync because of their attention to acclimatisation, and it paid off — every member of our group of six summited Kala Patthar without a single bad day. Special thanks to the porters who were genuinely some of the kindest humans on the mountain.",
  },
  {
    name: "Marcus Ehrhardt",
    location: "Germany",
    date: "May 2025",
    title: "Annapurna Circuit, perfectly planned",
    rating: 5,
    body: "Detailed pre-trip prep, transparent pricing, and a guide who knew every shortcut and side-trip on the trail. The Tilicho add-on they suggested was the highlight of the trip.",
  },
  {
    name: "Sophia Almeida",
    location: "Brazil",
    date: "Mar 2025",
    title: "Solo female trekker, fully supported",
    rating: 5,
    body: "I was nervous to trek alone in Nepal — Himalayan Sync paired me with a wonderful female guide and made every logistical detail disappear. I felt safe, seen and inspired the whole way to Mardi Himal.",
  },
];

const googleReviews: Review[] = [
  {
    name: "James O'Connell",
    location: "Ireland",
    date: "Nov 2025",
    rating: 5,
    body: "Booked the Manaslu Circuit with Himalayan Sync. Professional from day one — permits sorted, transport on time, food on the trail surprisingly good. The team WhatsApp'd my family daily with location updates, a small touch that meant a lot.",
  },
  {
    name: "Priya Iyer",
    location: "India",
    date: "Oct 2025",
    rating: 5,
    body: "Did the Poon Hill trek as a warm-up — even on a 4-day itinerary the experience felt premium. Quick replies on WhatsApp, fair pricing and a guide (Suman) who treated us to local tea-house stories every evening.",
  },
  {
    name: "Liam Carter",
    location: "Australia",
    date: "Apr 2025",
    rating: 5,
    body: "Helicopter return from EBC sorted in 24 hours after a teammate got sick — the duty-of-care from Himalayan Sync was outstanding. Will book my next Himalayan trip with them, no question.",
  },
  {
    name: "Anna Müller",
    location: "Switzerland",
    date: "Feb 2025",
    rating: 5,
    body: "Reliable, transparent, and the trip designer actually listens. We customised our Langtang-Gosainkunda combo and every change was confirmed within hours. Lovely team in Kathmandu too.",
  },
];

const PlatformCarousel = ({
  title,
  badge,
  badgeColor,
  reviews,
  reviewUrl,
  totalRating,
  totalCount,
}: {
  title: string;
  badge: string;
  badgeColor: string;
  reviews: Review[];
  reviewUrl: string;
  totalRating: number;
  totalCount: string;
}) => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
  }, [api]);

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-4 sm:p-5 md:p-7 min-w-0 overflow-hidden">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div
            className={`px-3 py-1.5 rounded-md font-bold text-xs uppercase tracking-wider ${badgeColor}`}
          >
            {badge}
          </div>
          <div>
            <p className="font-display text-base font-semibold text-primary-foreground">{title}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 ${i < Math.round(totalRating) ? "fill-amber-400 text-amber-400" : "text-white/20"}`}
                  />
                ))}
              </div>
              <span className="text-xs text-primary-foreground/60">
                {totalRating.toFixed(1)} · {totalCount}
              </span>
            </div>
          </div>
        </div>
        <a
          href={reviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:flex items-center gap-1.5 text-xs text-accent hover:text-accent/80 font-body"
        >
          View all <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <Carousel setApi={setApi} opts={{ align: "start", loop: true }}>
        <CarouselContent>
          {reviews.map((r, i) => (
            <CarouselItem key={i}>
              <div className="min-h-[220px]">
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-4 w-4 ${idx < r.rating ? "fill-amber-400 text-amber-400" : "text-white/20"}`}
                    />
                  ))}
                </div>
                {r.title && (
                  <p className="font-display text-lg font-semibold text-primary-foreground mb-2">{r.title}</p>
                )}
                <p className="font-body text-sm text-primary-foreground/80 leading-relaxed mb-4 line-clamp-6 break-words">
                  "{r.body}"
                </p>
                <div className="pt-3 border-t border-white/10">
                  <p className="font-display text-sm font-semibold text-primary-foreground">{r.name}</p>
                  <p className="text-xs text-primary-foreground/50 font-body">
                    {r.location ? `${r.location} · ` : ""}
                    {r.date}
                  </p>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <div className="flex items-center justify-between mt-5">
        <div className="flex gap-1.5">
          {reviews.map((_, i) => (
            <button
              key={i}
              onClick={() => api?.scrollTo(i)}
              className={`h-1.5 rounded-full transition-all ${i === current ? "w-5 bg-accent" : "w-1.5 bg-white/25"}`}
              aria-label={`Go to review ${i + 1}`}
            />
          ))}
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => api?.scrollPrev()}
            className="p-1.5 rounded-full border border-white/20 text-primary-foreground/70 hover:text-accent hover:border-accent transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => api?.scrollNext()}
            className="p-1.5 rounded-full border border-white/20 text-primary-foreground/70 hover:text-accent hover:border-accent transition-colors"
            aria-label="Next"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

const ReviewsPlatforms = () => {
  return (
    <section className="py-20 lg:py-28 bg-foreground relative overflow-hidden">
      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="font-body text-sm uppercase tracking-[0.3em] text-accent font-medium mb-4">
            Verified reviews
          </p>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4">
            Read what travelers say
          </h2>
          <p className="font-body text-primary-foreground/60">
            Real, verified reviews from TripAdvisor and Google — straight from the people who walked these trails with Himalayan Sync.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 lg:gap-8 max-w-6xl mx-auto">
          <PlatformCarousel
            title="TripAdvisor"
            badge="TripAdvisor"
            badgeColor="bg-emerald-500 text-emerald-950"
            reviews={tripAdvisorReviews}
            reviewUrl="https://www.tripadvisor.com/"
            totalRating={5.0}
            totalCount="240+ reviews"
          />
          <PlatformCarousel
            title="Google Reviews"
            badge="Google"
            badgeColor="bg-blue-500 text-blue-950"
            reviews={googleReviews}
            reviewUrl="https://www.google.com/maps"
            totalRating={4.9}
            totalCount="180+ reviews"
          />
        </div>

      </div>
    </section>
  );
};

export default ReviewsPlatforms;
