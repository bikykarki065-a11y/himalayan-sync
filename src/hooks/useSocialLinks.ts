import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface SocialLink {
  id: string;
  platform_name: string;
  url: string;
  icon_name: string;
  is_visible: boolean;
  sort_order: number;
}

/**
 * Fetches visible social links. Lightweight: single query, no joins, public RLS.
 * Pass `allForAdmin: true` to fetch every row (requires admin role).
 */
export function useSocialLinks(allForAdmin = false) {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLinks = async () => {
    let query = (supabase.from as any)("social_links")
      .select("id, platform_name, url, icon_name, is_visible, sort_order")
      .order("sort_order", { ascending: true });
    if (!allForAdmin) query = query.eq("is_visible", true);
    const { data } = await query;
    setLinks((data as SocialLink[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchLinks();
    const channel = supabase
      .channel("social-links-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "social_links" },
        () => fetchLinks(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allForAdmin]);

  return { links, loading, refetch: fetchLinks };
}
