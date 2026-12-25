import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  BlogItem,
  getLocalBlogs,
  saveLocalBlogs,
  normalizeBlogItem,
  subscribeToBlogsChange
} from "@/lib/blogsStorage";

export type { BlogItem };

export function useBlogs(publicOnly = true) {
  // Synchronous state initialization from local storage ensures 0ms delay / no blank flicker
  const [blogs, setBlogs] = useState<BlogItem[]>(() => {
    const local = getLocalBlogs();
    return publicOnly ? local.filter((b) => b.is_published) : local;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBlogs = useCallback(async () => {
    setError(null);
    try {
      // 1. Try fetching from Supabase "blogs" table
      let query = (supabase.from as any)("blogs").select("*");

      if (publicOnly) {
        query = query.eq("is_published", true);
      }

      query = query.order("published_at", { ascending: false });

      const { data, error: sbError } = await query;

      if (sbError) {
        console.warn("[useBlogs] Supabase query notice:", sbError.message);
        setError(sbError.message);
        // Fallback to local storage
        const local = getLocalBlogs();
        setBlogs(publicOnly ? local.filter((b) => b.is_published) : local);
        return;
      }

      if (data && Array.isArray(data) && data.length > 0) {
        const normalized = data.map(normalizeBlogItem);
        // Sync with local storage for offline use
        if (!publicOnly) {
          saveLocalBlogs(normalized);
        }
        setBlogs(publicOnly ? normalized.filter((b) => b.is_published) : normalized);
      } else {
        // Fallback to local storage if DB is empty
        const local = getLocalBlogs();
        setBlogs(publicOnly ? local.filter((b) => b.is_published) : local);
      }
    } catch (err: any) {
      console.warn("[useBlogs] Connection error, using local data:", err);
      setError(err?.message || "Connection error");
      const local = getLocalBlogs();
      setBlogs(publicOnly ? local.filter((b) => b.is_published) : local);
    } finally {
      setLoading(false);
    }
  }, [publicOnly]);

  useEffect(() => {
    fetchBlogs();

    // Instant local synchronization across components
    const unsubscribeLocal = subscribeToBlogsChange(() => {
      const local = getLocalBlogs();
      setBlogs(publicOnly ? local.filter((b) => b.is_published) : local);
    });

    // Supabase realtime updates
    let channel: ReturnType<typeof supabase.channel> | null = null;
    try {
      channel = supabase
        .channel(`blogs-rt-${Math.random().toString(36).slice(2)}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "blogs" },
          () => {
            fetchBlogs();
          }
        )
        .subscribe();
    } catch {
      // Realtime offline
    }

    return () => {
      unsubscribeLocal();
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [fetchBlogs, publicOnly]);

  return { blogs, loading, error, refetch: fetchBlogs };
}

export function useBlogBySlug(slug: string | undefined) {
  const [blog, setBlog] = useState<BlogItem | null>(() => {
    if (!slug) return null;
    const local = getLocalBlogs();
    return local.find((b) => b.slug === slug) || null;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBlog = useCallback(async () => {
    if (!slug) {
      setLoading(false);
      return;
    }
    setError(null);

    // Initial check from local storage
    const local = getLocalBlogs();
    const foundLocal = local.find((b) => b.slug === slug);
    if (foundLocal) {
      setBlog(foundLocal);
    }

    try {
      const { data, error: sbError } = await (supabase.from as any)("blogs")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

      if (!sbError && data) {
        setBlog(normalizeBlogItem(data));
      } else if (!foundLocal) {
        setError(sbError?.message || "Article not found");
      }
    } catch (err: any) {
      if (!foundLocal) {
        setError(err?.message || "Connection error");
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchBlog();

    const unsubscribeLocal = subscribeToBlogsChange(() => {
      if (!slug) return;
      const local = getLocalBlogs();
      const updated = local.find((b) => b.slug === slug);
      if (updated) setBlog(updated);
    });

    return () => {
      unsubscribeLocal();
    };
  }, [fetchBlog, slug]);

  return { blog, loading, error, refetch: fetchBlog };
}
