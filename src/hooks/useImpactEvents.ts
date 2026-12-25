import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ImpactEvent {
  id: string;
  title: string;
  slug: string;
  event_month: string;
  summary: string | null;
  content: string | null;
  featured_image: string | null;
  gallery_images: string[];
  display_order: number;
  status: "draft" | "published";
  created_at: string;
  updated_at?: string;
}

const table = () => (supabase.from as any)("impact_events");

const normalise = (row: any): ImpactEvent => ({
  ...row,
  gallery_images: Array.isArray(row?.gallery_images)
    ? row.gallery_images
    : (() => {
        try { return JSON.parse(row?.gallery_images ?? "[]"); } catch { return []; }
      })(),
});

/**
 * Sample initiatives shown when the `impact_events` table hasn't been created
 * yet (or the backend is unreachable) so the public pages never render empty.
 */
const FALLBACK_EVENTS: ImpactEvent[] = [
  {
    id: "fallback-1",
    title: "School Supplies Drive in Thame Village",
    slug: "school-supplies-thame",
    event_month: "October 2026",
    summary:
      "Our guides carried 240 kg of books, stationery and warm clothing to the Thame valley primary school ahead of winter.",
    content:
      "Every autumn our team sets aside a portion of trekking revenue for the schools closest to our routes.\n\nThis October we delivered 240 kg of learning materials, winter jackets and solar lamps to Thame primary school, reaching 86 students. Porters and guides from the same valley led the distribution.",
    featured_image: "/himalayan-sync-photo/Everest Base Camp Trek 1.jpg",
    gallery_images: [],
    display_order: 1,
    status: "published",
    created_at: new Date().toISOString(),
  },
  {
    id: "fallback-2",
    title: "Porter Welfare & Insurance Workshop",
    slug: "porter-welfare-workshop",
    event_month: "September 2026",
    summary:
      "A two-day training covering altitude first aid, fair load limits and insurance enrolment for 45 porters.",
    content:
      "Porter welfare sits at the centre of how we operate. In September we hosted a two-day workshop in Lukla covering altitude sickness recognition, safe load limits, cold-weather gear use and full insurance enrolment for 45 porters.",
    featured_image: "/himalayan-sync-photo/Annapurna Circuit Trek 1.jpg",
    gallery_images: [],
    display_order: 2,
    status: "published",
    created_at: new Date().toISOString(),
  },
  {
    id: "fallback-3",
    title: "Everest Trail Clean-Up Expedition",
    slug: "everest-trail-clean-up",
    event_month: "August 2026",
    summary:
      "Volunteers and staff removed over 600 kg of waste between Namche Bazaar and Tengboche.",
    content:
      "Joined by returning trekkers, our crew swept the Namche–Tengboche corridor and carried out more than 600 kg of mixed waste for sorting and recycling in Kathmandu.",
    featured_image: "/himalayan-sync-photo/default-hero.jpg",
    gallery_images: [],
    display_order: 3,
    status: "published",
    created_at: new Date().toISOString(),
  },
];

/** Never let a slow/unreachable backend keep the page on a spinner. */
const withTimeout = async <T,>(p: Promise<T>, ms = 5000): Promise<T | null> => {
  try {
    return await Promise.race([
      p,
      new Promise<null>((res) => setTimeout(() => res(null), ms)),
    ]);
  } catch {
    return null;
  }
};

export const usePublishedImpactEvents = () =>
  useQuery({
    queryKey: ["impact_events", "published"],
    queryFn: async () => {
      const res = await withTimeout(
        table().select("*").eq("status", "published").order("display_order", { ascending: true }) as Promise<any>,
      );
      const rows = (res?.data ?? []).map(normalise) as ImpactEvent[];
      return rows.length ? rows : FALLBACK_EVENTS;
    },
    placeholderData: FALLBACK_EVENTS,
    staleTime: 60_000,
  });

export const useImpactEventBySlug = (slug?: string) =>
  useQuery({
    queryKey: ["impact_events", "slug", slug],
    enabled: !!slug,
    queryFn: async () => {
      const res = await withTimeout(
        table().select("*").eq("slug", slug).maybeSingle() as Promise<any>,
      );
      if (res?.data) return normalise(res.data);
      return FALLBACK_EVENTS.find((e) => e.slug === slug) ?? null;
    },

  });

