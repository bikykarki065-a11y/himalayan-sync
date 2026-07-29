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

export const usePublishedImpactEvents = () =>
  useQuery({
    queryKey: ["impact_events", "published"],
    queryFn: async () => {
      const { data, error } = await table()
        .select("*")
        .eq("status", "published")
        .order("display_order", { ascending: true });
      if (error) throw error;
      return (data ?? []).map(normalise) as ImpactEvent[];
    },
    staleTime: 60_000,
  });

export const useImpactEventBySlug = (slug?: string) =>
  useQuery({
    queryKey: ["impact_events", "slug", slug],
    enabled: !!slug,
    queryFn: async () => {
      const { data, error } = await table()
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data ? normalise(data) : null;
    },
  });
