import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface TrustBadge {
  id: string;
  name: string;
  logo_url: string | null;
  type: "recommended_on" | "follow_us" | string;
  redirect_url: string | null;
  sort_order: number;
  created_at: string;
}

export const useTrustBadges = (type?: "recommended_on" | "follow_us") => {
  return useQuery({
    queryKey: ["trust_badges", type ?? "all"],
    queryFn: async () => {
      let q = (supabase.from as any)("trust_badges").select("*").order("sort_order", { ascending: true });
      if (type) q = q.eq("type", type);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as TrustBadge[];
    },
    staleTime: 60_000,
  });
};

export interface FooterLink {
  id: string;
  label: string;
  url_route: string;
  sort_order: number;
}

export const useFooterLinks = () => {
  return useQuery({
    queryKey: ["footer_links"],
    queryFn: async () => {
      const { data, error } = await (supabase.from as any)("footer_links")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as FooterLink[];
    },
    staleTime: 60_000,
  });
};

export interface PaymentSetting {
  id: string;
  gateway_name: string; // 'Stripe' | 'PayPal' | 'Bank Transfer'
  is_enabled: boolean;
  instructions_or_details: string | null;
  updated_at: string;
}

export const usePaymentSettings = () => {
  return useQuery({
    queryKey: ["payment_settings"],
    queryFn: async () => {
      const { data, error } = await (supabase.from as any)("payment_settings")
        .select("*")
        .order("gateway_name", { ascending: true });
      if (error) throw error;
      return (data ?? []) as PaymentSetting[];
    },
    staleTime: 30_000,
  });
};
