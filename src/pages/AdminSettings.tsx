import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { hasLocalAdminAccess } from "@/lib/adminBypass";
import { useSiteConfig, SiteConfigItem } from "@/hooks/useSiteConfig";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Save, Trash2, Settings, CreditCard, Share2, Phone } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import ManageTrustBadges from "@/components/admin/ManageTrustBadges";
import ManageFooterLinks from "@/components/admin/ManageFooterLinks";
import ManagePaymentSettings from "@/components/admin/ManagePaymentSettings";
import ManageFounder from "@/components/admin/ManageFounder";
import ManageStaffCard from "@/components/admin/ManageStaffCard";
import LeadsDashboard from "@/components/admin/LeadsDashboard";
import ManageVideoReviews from "@/components/admin/ManageVideoReviews";
import ManagePartners from "@/components/admin/ManagePartners";
import ManageResources from "@/components/admin/ManageResources";
import ManageSustainability from "@/components/admin/ManageSustainability";

const GROUP_META: Record<string, { label: string; icon: React.ElementType }> = {
  payment: { label: "Payment Links", icon: CreditCard },
  social: { label: "Social Media", icon: Share2 },
  contact: { label: "Contact Info", icon: Phone },
};

const AdminSettings = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: configs, isLoading } = useSiteConfig();
  const [edits, setEdits] = useState<Record<string, { label: string; value: string }>>({});
  const [newItems, setNewItems] = useState<{ key: string; value: string; group: string; label: string }[]>([]);

  useEffect(() => {
    const checkAuth = async () => {
      if (hasLocalAdminAccess()) return;
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { navigate("/admin/login"); return; }
        const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", session.user.id);
        if (!roles?.some((r) => r.role === "admin")) { navigate("/admin/login"); toast.error("Admin access required"); }
      } catch { /* offline — local bypass already handled above */ }
    };
    checkAuth();
  }, [navigate]);


  useEffect(() => {
    if (configs) {
      const map: Record<string, { label: string; value: string }> = {};
      configs.forEach((c) => { map[c.id] = { label: c.label, value: c.config_value }; });
      setEdits(map);
    }
  }, [configs]);

  const handleSave = async (item: SiteConfigItem) => {
    const edit = edits[item.id];
    if (!edit) return;
    const { error } = await supabase.from("site_config").update({ config_value: edit.value, label: edit.label }).eq("id", item.id);
    if (error) { toast.error("Failed to update"); return; }
    toast.success(`Updated "${edit.label}"`);
    queryClient.invalidateQueries({ queryKey: ["site-config"] });
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("site_config").delete().eq("id", id);
    if (error) { toast.error("Failed to delete"); return; }
    toast.success("Deleted");
    queryClient.invalidateQueries({ queryKey: ["site-config"] });
  };

  const handleAddNew = async (item: typeof newItems[0], idx: number) => {
    if (!item.key || !item.value) { toast.error("Key and value required"); return; }
    try {
      const { error } = await supabase.from("site_config").insert({
        config_key: item.key, config_value: item.value, config_group: item.group, label: item.label || item.key,
      });
      if (error) {
        console.warn("[site_config insert]", error);
        // Local fallback only when DB is genuinely unreachable
        try {
          const cached = JSON.parse(localStorage.getItem("site_config_drafts") || "[]");
          cached.push(item);
          localStorage.setItem("site_config_drafts", JSON.stringify(cached));
        } catch { /* quota */ }
        toast.error(`Could not save to database: ${error.message}`);
      } else {
        toast.success(`Saved "${item.label || item.key}"`);
        queryClient.invalidateQueries({ queryKey: ["site-config"] });
      }
    } catch (err: any) {
      console.warn("[site_config insert]", err);
      toast.error(err?.message || "Save failed");
    }
    setNewItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const grouped = configs?.reduce((acc, c) => {
    (acc[c.config_group] = acc[c.config_group] || []).push(c);
    return acc;
  }, {} as Record<string, SiteConfigItem[]>) || {};

  if (isLoading) return <AdminLayout title="Site Configuration" icon={<Settings className="h-5 w-5 text-accent" />}><div className="flex items-center justify-center py-20"><p className="text-gray-500">Loading...</p></div></AdminLayout>;

  return (
    <AdminLayout title="Site Configuration" icon={<Settings className="h-5 w-5 text-accent" />}>
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        <ManagePaymentSettings />
        <ManageFounder />
        <ManageStaffCard />
        <LeadsDashboard />
        <ManageTrustBadges />
        <ManageFooterLinks />
        <ManageVideoReviews />
        <ManagePartners />
        <ManageSustainability />
        <ManageResources />
        {Object.entries(GROUP_META).map(([group, meta]) => {
          const items = grouped[group] || [];
          const Icon = meta.icon;
          return (
            <div key={group} className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-accent" />
                </div>
                <h2 className="font-display text-lg font-bold text-white">{meta.label}</h2>
              </div>
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex flex-col sm:flex-row gap-3 items-end">
                    <div className="flex-1 space-y-1">
                      <Label className="text-xs text-muted-foreground">{item.config_key}</Label>
                      <Input
                        value={edits[item.id]?.label || ""}
                        onChange={(e) => setEdits((p) => ({ ...p, [item.id]: { ...p[item.id], label: e.target.value } }))}
                        placeholder="Label"
                        className="rounded-lg text-sm bg-[#0a0a0f] border-white/10 text-white"
                      />
                    </div>
                    <div className="flex-[2] space-y-1">
                      <Label className="text-xs text-gray-400">Value</Label>
                      <Input
                        value={edits[item.id]?.value || ""}
                        onChange={(e) => setEdits((p) => ({ ...p, [item.id]: { ...p[item.id], value: e.target.value } }))}
                        placeholder="Value"
                        className="rounded-lg text-sm bg-[#0a0a0f] border-white/10 text-white"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleSave(item)} className="rounded-lg bg-accent text-accent-foreground hover:bg-accent/90"><Save className="h-4 w-4" /></Button>
                      <Button size="sm" onClick={() => handleDelete(item.id)} className="rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/20"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Add new config */}
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-lg font-bold text-white">Add New Config</h2>
            <Button
              size="sm"
              onClick={() => setNewItems((p) => [...p, { key: "", value: "", group: "general", label: "" }])}
              className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl"
            >
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </div>
          {newItems.length === 0 && (
            <p className="text-sm text-gray-500">Click <span className="text-accent">Add</span> to draft a new config entry.</p>
          )}
          {newItems.map((item, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row gap-3 items-end mb-4">
              <div className="flex-1">
                <Label className="text-xs text-gray-400">Group</Label>
                <select
                  value={item.group}
                  onChange={(e) => setNewItems((p) => p.map((it, i) => i === idx ? { ...it, group: e.target.value } : it))}
                  className="w-full rounded-lg border border-white/10 bg-[#0a0a0f] text-white px-3 py-2 text-sm"
                >
                  <option value="payment">Payment</option>
                  <option value="social">Social</option>
                  <option value="contact">Contact</option>
                  <option value="general">General</option>
                </select>
              </div>
              <div className="flex-1">
                <Label className="text-xs text-gray-400">Key</Label>
                <Input value={item.key} onChange={(e) => setNewItems((p) => p.map((it, i) => i === idx ? { ...it, key: e.target.value } : it))} placeholder="config_key" className="rounded-lg text-sm bg-[#0a0a0f] border-white/10 text-white" />
              </div>
              <div className="flex-1">
                <Label className="text-xs text-gray-400">Label</Label>
                <Input value={item.label} onChange={(e) => setNewItems((p) => p.map((it, i) => i === idx ? { ...it, label: e.target.value } : it))} placeholder="Display Label" className="rounded-lg text-sm bg-[#0a0a0f] border-white/10 text-white" />
              </div>
              <div className="flex-[2]">
                <Label className="text-xs text-gray-400">Value</Label>
                <Input value={item.value} onChange={(e) => setNewItems((p) => p.map((it, i) => i === idx ? { ...it, value: e.target.value } : it))} placeholder="URL or value" className="rounded-lg text-sm bg-[#0a0a0f] border-white/10 text-white" />
              </div>
              <Button size="sm" onClick={() => handleAddNew(item, idx)} className="rounded-lg bg-accent text-accent-foreground hover:bg-accent/90"><Save className="h-4 w-4" /></Button>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
