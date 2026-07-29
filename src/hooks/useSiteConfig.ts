import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface SiteConfigItem {
  id: string;
  config_key: string;
  config_value: string;
  config_group: string;
  label: string;
}

export const useSiteConfig = (group?: string) => {
  return useQuery({
    queryKey: ["site-config", group],
    queryFn: async () => {
      let query = supabase.from("site_config").select("*");
      if (group) query = query.eq("config_group", group);
      const { data, error } = await query;
      if (error) throw error;
      return data as SiteConfigItem[];
    },
    staleTime: 1000 * 60 * 5,
  });
};

export const useConfigValue = (key: string) => {
  const { data } = useSiteConfig();
  return data?.find((c) => c.config_key === key)?.config_value || "";
};

export const useConfigMap = () => {
  const { data, isLoading } = useSiteConfig();
  const map: Record<string, string> = {};
  data?.forEach((c) => {
    map[c.config_key] = c.config_value;
  });
  return { config: map, isLoading };
};
