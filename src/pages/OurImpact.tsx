import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { usePublishedImpactEvents } from "@/hooks/useImpactEvents";
import { HeartHandshake, Loader2, ArrowRight } from "lucide-react";

const OurImpact = () => {
  const { data: events, isLoading } = usePublishedImpactEvents();

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <header className="relative pt-32 pb-16 bg-gradient-to-b from-emerald-50 via-white to-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium mb-5">
            <HeartHandshake className="h-3.5 w-3.5" /> Community & Social Responsibility
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">
            Giving Back to the Himalayas
          </h1>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            Every trek supports the villages, guides, and mountain ecosystems that make our journeys possible.
            Follow our monthly impact — one initiative at a time.
          </p>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 py-14">
        {isLoading ? (
          <div className="flex items-center gap-2 text-gray-500 justify-center py-16">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading initiatives…
          </div>
        ) : !events || events.length === 0 ? (
          <div className="text-center py-16 text-gray-500 border border-dashed border-gray-200 rounded-2xl">
            No initiatives published yet. Check back soon.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((e) => (
              <Link key={e.id} to={`/our-impact/${e.slug}`}
                className="group rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all">
                <div className="aspect-[4/3] bg-gray-100 overflow-hidden rounded-t-2xl">
                  <img
                    src={e.featured_image || "/himalayan-sync-photo/default-hero.jpg"}
                    alt={e.title}
                    onError={(evt) => {
                      evt.currentTarget.src = "/himalayan-sync-photo/default-hero.jpg";
                    }}
                    className="h-48 w-full object-cover rounded-t-2xl group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
                    {e.event_month}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-gray-900 group-hover:text-emerald-700 transition-colors">
                    {e.title}
                  </h3>
                  {e.summary && <p className="mt-2 text-sm text-gray-600 line-clamp-3">{e.summary}</p>}
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                    Read the story <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
};

export default OurImpact;
