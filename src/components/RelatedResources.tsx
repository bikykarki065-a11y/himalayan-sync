import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, Mountain } from "lucide-react";

export interface ResourceLink {
  label: string;
  href: string;
}

interface RelatedResourcesProps {
  groups?: { title: string; icon?: "guide" | "trek"; links: ResourceLink[] }[];
}

const DEFAULT_GROUPS: NonNullable<RelatedResourcesProps["groups"]> = [
  {
    title: "Essential Guides",
    icon: "guide",
    links: [
      { label: "Everest Region Overview", href: "/destinations/nepal/everest-region" },
      { label: "Altitude Sickness & Safety Guide", href: "/resources/altitude-guide" },
      { label: "Trekking Equipment Checklist", href: "/resources/packing-guide" },
      { label: "Himalayan Weather & Best Seasons", href: "/resources/weather-guide" },
    ],
  },
  {
    title: "Alternative Everest Itineraries",
    icon: "trek",
    links: [
      { label: "Everest Base Camp Trek – 10 Days", href: "/treks/everest-base-camp-10-days" },
      { label: "Everest Base Camp Trek – 14 Days", href: "/treks/everest-base-camp-trek-14-days" },
      {
        label: "Everest Base Camp Trek with Helicopter Return",
        href: "/treks/everest-base-camp-trek-with-helicopter-return",
      },
    ],
  },
];

/** Dedicated internal-linking block rendered immediately above the site footer. */
const RelatedResources = ({ groups = DEFAULT_GROUPS }: RelatedResourcesProps) => (
  <section className="border-t border-white/10 bg-slate-900/60">
    <div className="container mx-auto px-6 lg:px-8 py-14">
      <h2 className="font-display text-2xl md:text-3xl font-bold text-white mb-8">
        Related Resources &amp; Trek Options
      </h2>
      <div className="grid md:grid-cols-2 gap-6">
        {groups?.map((g) => (
          <div key={g.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h3 className="font-display text-lg font-semibold text-white mb-4 flex items-center gap-2">
              {g.icon === "trek" ? (
                <Mountain className="h-5 w-5 text-emerald-300" />
              ) : (
                <BookOpen className="h-5 w-5 text-emerald-300" />
              )}
              {g.title}
            </h3>
            <ul className="space-y-2.5">
              {g.links?.map((l) => (
                <li key={l.href}>
                  <Link
                    to={l.href}
                    className="group inline-flex items-start gap-2 text-sm text-white/75 hover:text-emerald-300 transition-colors"
                  >
                    <ArrowUpRight className="h-4 w-4 mt-0.5 shrink-0 opacity-60 group-hover:opacity-100" />
                    <span>{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default RelatedResources;
