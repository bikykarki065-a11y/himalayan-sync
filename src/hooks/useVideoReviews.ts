import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { extractYouTubeId, getYouTubeThumbnail } from "@/lib/youtube";
import {
  VideoReviewRow,
  getLocalVideoReviews,
  saveLocalVideoReviews,
  subscribeToVideoReviewsChange
} from "@/lib/videoReviewsStorage";

export type { VideoReviewRow };

export function useVideoReviews(publicOnly = true) {
  // Initialize synchronously from localStorage so UI is instantly populated without flicker
  const [videos, setVideos] = useState<VideoReviewRow[]>(() => {
    const local = getLocalVideoReviews();
    return publicOnly ? local.filter((v) => v.is_visible) : local;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVideos = useCallback(async () => {
    setError(null);
    try {
      let query = (supabase.from as any)("video_reviews").select("*");

      if (publicOnly) {
        query = query.eq("is_visible", true);
      }

      query = query.order("created_at", { ascending: false });

      const { data, error: sbError } = await query;

      if (sbError) {
        // When Supabase table is not yet migrated, offline, or returns error
        console.warn("[useVideoReviews] Supabase query notice:", sbError.message);
        setError(sbError.message);

        // Fallback to local storage
        const local = getLocalVideoReviews();
        setVideos(publicOnly ? local.filter((v) => v.is_visible) : local);
        return;
      }

      if (data && Array.isArray(data)) {
        const normalized: VideoReviewRow[] = data.map((item: any) => {
          const ytId = item.youtube_id || extractYouTubeId(item.video_url) || "";
          const thumb = item.thumbnail_url || (ytId ? getYouTubeThumbnail(ytId) : null);
          return {
            id: item.id,
            title: item.title || "Video Review",
            client_name: item.client_name || "Adventurer",
            destination: item.destination || "Himalayas, Nepal",
            video_url: item.video_url || "",
            youtube_id: ytId,
            thumbnail_url: thumb,
            description: item.description || null,
            rating: typeof item.rating === "number" ? item.rating : 5,
            is_fullscreen: item.is_fullscreen ?? item.allow_fullscreen ?? true,
            allow_fullscreen: item.allow_fullscreen ?? item.is_fullscreen ?? true,
            is_visible: item.is_visible ?? true,
            sort_order: item.sort_order ?? 0,
            created_at: item.created_at,
            updated_at: item.updated_at,
          };
        });

        // Sync fresh data from Supabase to local storage
        if (!publicOnly) {
          saveLocalVideoReviews(normalized);
        }
        setVideos(publicOnly ? normalized.filter((v) => v.is_visible) : normalized);
      } else {
        // Database returned empty, fallback to local storage
        const local = getLocalVideoReviews();
        setVideos(publicOnly ? local.filter((v) => v.is_visible) : local);
      }
    } catch (err: any) {
      console.warn("[useVideoReviews] Connection error, using local data:", err);
      setError(err?.message || "Connection error");
      const local = getLocalVideoReviews();
      setVideos(publicOnly ? local.filter((v) => v.is_visible) : local);
    } finally {
      setLoading(false);
    }
  }, [publicOnly]);

  useEffect(() => {
    fetchVideos();

    // Listen to local changes (instant sync across admin actions and public views)
    const unsubscribeLocal = subscribeToVideoReviewsChange(() => {
      const local = getLocalVideoReviews();
      setVideos(publicOnly ? local.filter((v) => v.is_visible) : local);
    });

    // Also listen to Supabase realtime changes if connected
    let channel: ReturnType<typeof supabase.channel> | null = null;
    try {
      channel = supabase
        .channel(`video-reviews-rt-${Math.random().toString(36).slice(2)}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "video_reviews" },
          () => {
            fetchVideos();
          }
        )
        .subscribe();
    } catch (err) {
      // Realtime channel offline
    }

    return () => {
      unsubscribeLocal();
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [fetchVideos, publicOnly]);

  return { videos, loading, error, refetch: fetchVideos };
}
