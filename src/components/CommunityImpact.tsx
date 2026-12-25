import { Link } from "react-router-dom";
import { ArrowRight, HeartHandshake } from "lucide-react";
import { usePublishedImpactEvents } from "@/hooks/useImpactEvents";

const CommunityImpact = () => {
  const { data: events } = usePublishedImpactEvents();
  const preview = (events ?? []).slice(0, 3);

  if (preview.length === 0) return null;

  return (
    <section id="our-impact" className="py-20 bg-gradient-to-b from-white to-emerald-50/40 scroll-mt-24">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium mb-3">
              <HeartHandshake className="h-3.5 w-3.5" /> Community & Mountain Welfare
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
              Giving back with every journey
            </h2>
            <p className="mt-2 text-gray-600 max-w-xl">
              Follow our monthly initiatives supporting Himalayan villages, guides, and fragile mountain ecosystems.
            </p>
          </div>
          <Link to="/our-impact"
            className="inline-flex items-center gap-2 self-start md:self-auto bg-emerald-600 text-white font-semibold px-5 py-2.5 rounded-full hover:bg-emerald-700 transition">
            View All Initiatives <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {preview.map((e) => (
            <Link key={e.id} to={`/our-impact/${e.slug}`}
              className="group rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all">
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
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  {e.event_month}
                </span>
                <h3 className="mt-1.5 text-lg font-semibold text-gray-900 group-hover:text-emerald-700 transition-colors">
                  {e.title}
                </h3>
                {e.summary && <p className="mt-2 text-sm text-gray-600 line-clamp-2">{e.summary}</p>}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CommunityImpact;
