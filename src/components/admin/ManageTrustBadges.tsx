import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useTrustBadges, TrustBadge } from "@/hooks/useSiteContent";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Save, Trash2, Upload, Award, Image as ImageIcon } from "lucide-react";

const STORAGE_BUCKET = "trust-badges";

type Draft = {
  id?: string;
  name: string;
  logo_url: string | null;
  type: "recommended_on" | "follow_us";
  redirect_url: string;
  sort_order: number;
};

const emptyDraft = (): Draft => ({
  name: "",
  logo_url: null,
  type: "recommended_on",
  redirect_url: "",
  sort_order: 0,
});

const ManageTrustBadges = () => {
  const queryClient = useQueryClient();
  const { data: badges = [], isLoading } = useTrustBadges();
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [newRow, setNewRow] = useState<Draft | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  useEffect(() => {
    const map: Record<string, Draft> = {};
    badges.forEach((b) => {
      map[b.id] = {
        id: b.id,
        name: b.name,
        logo_url: b.logo_url,
        type: (b.type as "recommended_on" | "follow_us") || "recommended_on",
        redirect_url: b.redirect_url ?? "",
        sort_order: b.sort_order ?? 0,
      };
    });
    setDrafts(map);
  }, [badges]);

  const upload = async (file: File, key: string): Promise<string | null> => {
    setUploadingId(key);
    try {
      const path = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
      const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, { upsert: false });
      if (error) {
        toast.error(`Upload failed: ${error.message}`);
        return null;
      }
      const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
      return data.publicUrl;
    } finally {
      setUploadingId(null);
    }
  };

  const save = async (d: Draft) => {
    if (!d.name) return toast.error("Name is required");
    const payload = {
      name: d.name,
      logo_url: d.logo_url,
      type: d.type,
      redirect_url: d.redirect_url || null,
      sort_order: d.sort_order ?? 0,
    };
    if (d.id) {
      const { error } = await (supabase.from as any)("trust_badges").update(payload).eq("id", d.id);
      if (error) return toast.error(error.message);
      toast.success("Updated");
    } else {
      const { error } = await (supabase.from as any)("trust_badges").insert(payload);
      if (error) return toast.error(error.message);
      toast.success("Added");
      setNewRow(null);
    }
    queryClient.invalidateQueries({ queryKey: ["trust_badges"] });
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this badge?")) return;
    const { error } = await (supabase.from as any)("trust_badges").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    queryClient.invalidateQueries({ queryKey: ["trust_badges"] });
  };

  const renderRow = (d: Draft, key: string, onChange: (next: Draft) => void) => (
    <div key={key} className="grid grid-cols-1 md:grid-cols-[80px_1.2fr_1fr_1.5fr_70px_auto] gap-3 items-end p-3 rounded-xl bg-[#0a0a0f] border border-white/10">
      <div>
        <Label className="text-[10px] uppercase tracking-wider text-gray-400">Logo</Label>
        <div className="mt-1 h-14 w-14 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center overflow-hidden">
          {d.logo_url ? <img src={d.logo_url} alt={d.name} className="max-h-full max-w-full object-contain" /> : <ImageIcon className="h-5 w-5 text-gray-600" />}
        </div>
        <label className="mt-2 inline-flex items-center gap-1 text-[10px] text-accent cursor-pointer hover:underline">
          <Upload className="h-3 w-3" />{uploadingId === key ? "..." : "Upload"}
          <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
            const f = e.target.files?.[0]; if (!f) return;
            const url = await upload(f, key);
            if (url) onChange({ ...d, logo_url: url });
          }} />
        </label>
      </div>
      <div>
        <Label className="text-[10px] uppercase tracking-wider text-gray-400">Name</Label>
        <Input value={d.name} onChange={(e) => onChange({ ...d, name: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white" />
      </div>
      <div>
        <Label className="text-[10px] uppercase tracking-wider text-gray-400">Type</Label>
        <select
          value={d.type}
          onChange={(e) => onChange({ ...d, type: e.target.value as "recommended_on" | "follow_us" })}
          className="w-full rounded-md border border-white/10 bg-[#0a0a0f] text-white px-3 py-2 text-sm h-10"
        >
          <option value="recommended_on">Recommended On</option>
          <option value="follow_us">Follow Us</option>
        </select>
      </div>
      <div>
        <Label className="text-[10px] uppercase tracking-wider text-gray-400">Redirect URL</Label>
        <Input value={d.redirect_url} onChange={(e) => onChange({ ...d, redirect_url: e.target.value })} placeholder="https://..." className="bg-[#0a0a0f] border-white/10 text-white" />
      </div>
      <div>
        <Label className="text-[10px] uppercase tracking-wider text-gray-400">Order</Label>
        <Input type="number" value={d.sort_order} onChange={(e) => onChange({ ...d, sort_order: Number(e.target.value) || 0 })} className="bg-[#0a0a0f] border-white/10 text-white" />
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => save(d)} className="bg-accent text-accent-foreground hover:bg-accent/90"><Save className="h-4 w-4" /></Button>
        {d.id && <Button size="sm" onClick={() => remove(d.id!)} className="bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/20"><Trash2 className="h-4 w-4" /></Button>}
      </div>
    </div>
  );

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Award className="h-5 w-5 text-accent" />
          </div>
          <h2 className="font-display text-lg font-bold text-white">Trust Badges &amp; Social Links</h2>
        </div>
        <Button size="sm" onClick={() => setNewRow(emptyDraft())} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
          <Plus className="h-4 w-4 mr-1" /> Add Badge
        </Button>
      </div>

      {isLoading ? (
        <p className="text-gray-500 text-sm">Loading…</p>
      ) : (
        <div className="space-y-3">
          {badges.length === 0 && !newRow && <p className="text-sm text-gray-500">No trust badges yet. Click <span className="text-accent">Add Badge</span> to create one.</p>}
          {badges.map((b) => {
            const d = drafts[b.id]; if (!d) return null;
            return renderRow(d, b.id, (next) => setDrafts((p) => ({ ...p, [b.id]: next })));
          })}
          {newRow && renderRow(newRow, "__new__", (next) => setNewRow(next))}
        </div>
      )}
    </div>
  );
};

export default ManageTrustBadges;
