import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface VideoReviewRow {
  id: string;
  title: string;
  client_name: string | null;
  description: string | null;
  video_url: string;
  allow_fullscreen: boolean;
  is_visible: boolean;
  sort_order: number;
}

export function useVideoReviews(publicOnly = true) {
  const [videos, setVideos] = useState<VideoReviewRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchIt = async () => {
    let q = (supabase.from as any)("video_reviews").select("*").order("sort_order", { ascending: true });
    if (publicOnly) q = q.eq("is_visible", true);
    const { data } = await q;
    setVideos((data as VideoReviewRow[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchIt();
    const ch = supabase.channel(`video-reviews-rt-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "video_reviews" }, () => fetchIt())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicOnly]);

  return { videos, loading, refetch: fetchIt };
}
