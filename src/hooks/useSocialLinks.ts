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
    try {
      let query = (supabase.from as any)("social_links")
        .select("id, platform_name, url, icon_name, is_visible, sort_order")
        .order("sort_order", { ascending: true });
      if (!allForAdmin) query = query.eq("is_visible", true);
      const res = await query;
      setLinks(Array.isArray(res?.data) ? (res.data as SocialLink[]) : []);
    } catch {
      setLinks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    try {
      // unique channel name per hook instance — reusing one name across
      // multiple mounted components throws "cannot add postgres_changes
      // callbacks ... after subscribe()" and blanks the page.
      channel = supabase
        .channel(`social-links-realtime-${Math.random().toString(36).slice(2)}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "social_links" },
          () => fetchLinks(),
        )
        .subscribe();
    } catch {
      channel = null;
    }
    return () => {
      try {
        if (channel) supabase.removeChannel(channel);
      } catch {
        /* noop */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allForAdmin]);


  return { links, loading, refetch: fetchLinks };
}
