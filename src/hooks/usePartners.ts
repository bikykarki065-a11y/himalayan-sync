import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Partner {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  website_url: string | null;
  category: string;
  sort_order: number;
  is_visible: boolean;
}

export function usePartners(publicOnly = true) {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchIt = async () => {
    let q = (supabase.from as any)("partners").select("*").order("sort_order", { ascending: true });
    if (publicOnly) q = q.eq("is_visible", true);
    const { data } = await q;
    setPartners((data as Partner[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchIt();
    const ch = supabase.channel(`partners-rt-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "partners" }, () => fetchIt())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicOnly]);

  return { partners, loading, refetch: fetchIt };
}
