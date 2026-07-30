import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Testimonial {
  id: string;
  name: string;
  email: string;
  content: string;
  rating: number;
  image_url: string | null;
  is_verified: boolean;
  trek_id: string | null;
  sort_order: number;
  created_at: string;
}

export const useTestimonials = (opts: { onlyVerified?: boolean; trekId?: string } = {}) => {
  const { onlyVerified = true, trekId } = opts;
  const [data, setData] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      let query = supabase
        .from("testimonials")
        .select("id,name,email,content,rating,image_url,is_verified,trek_id,sort_order,created_at")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (onlyVerified) query = query.eq("is_verified", true);
      if (trekId) query = query.eq("trek_id", trekId);
      const { data: rows } = await query;
      if (!cancelled) {
        setData((rows || []) as Testimonial[]);
        setLoading(false);
      }
    };
    fetchData();

    const channel = supabase
      .channel(`testimonials-changes-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "testimonials" }, () => fetchData())
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [onlyVerified, trekId]);

  return { testimonials: data, loading };
};
