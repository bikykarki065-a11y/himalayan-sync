import { useState } from "react";
import { Plus, Trash2, Save, Award, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { usePartners, Partner } from "@/hooks/usePartners";

type Draft = Omit<Partner, "id"> & { id?: string };

const empty = (order = 0): Draft => ({
  name: "", description: "", logo_url: "", website_url: "",
  category: "partner", sort_order: order, is_visible: true,
});

const CATEGORIES = ["partner", "award", "certification"];

const uploadLogo = async (file: File): Promise<string> => {
  const path = `partners/${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
  const { error } = await supabase.storage.from("adventure-images").upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from("adventure-images").getPublicUrl(path);
  return data.publicUrl;
};

const ManagePartners = () => {
  const { partners, refetch } = usePartners(false);
  const [newRow, setNewRow] = useState<Draft | null>(null);

  const save = async (d: Draft) => {
    if (!d.name) return toast.error("Name required");
    const payload = {
      name: d.name, description: d.description || null, logo_url: d.logo_url || null,
      website_url: d.website_url || null, category: d.category, sort_order: d.sort_order || 0,
      is_visible: d.is_visible,
    };
    const res = d.id
      ? await (supabase.from as any)("partners").update(payload).eq("id", d.id)
      : await (supabase.from as any)("partners").insert(payload);
    if (res.error) return toast.error(res.error.message);
    toast.success(d.id ? "Updated" : "Added");
    setNewRow(null);
    refetch();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this partner?")) return;
    const { error } = await (supabase.from as any)("partners").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    refetch();
  };

  const Row = ({ row }: { row: Draft }) => {
    const [d, setD] = useState(row);
    const [busy, setBusy] = useState(false);
    const onFile = async (f: File) => {
      setBusy(true);
      try { const url = await uploadLogo(f); setD({ ...d, logo_url: url }); toast.success("Logo uploaded"); }
      catch (e: any) { toast.error(e.message || "Upload failed"); }
      finally { setBusy(false); }
    };
    return (
      <div className="p-4 rounded-xl bg-[#0a0a0f] border border-white/10 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Name</Label>
            <Input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Website URL</Label>
            <Input value={d.website_url || ""} onChange={(e) => setD({ ...d, website_url: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
        </div>
        <div>
          <Label className="text-[10px] uppercase tracking-wider text-gray-400">Description</Label>
          <Textarea rows={2} value={d.description || ""} onChange={(e) => setD({ ...d, description: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Category</Label>
            <select value={d.category} onChange={(e) => setD({ ...d, category: e.target.value })} className="w-full rounded-lg border border-white/10 bg-[#0a0a0f] text-white px-3 py-2 text-sm">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Order</Label>
            <Input type="number" value={d.sort_order} onChange={(e) => setD({ ...d, sort_order: Number(e.target.value) || 0 })} className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Logo</Label>
            <div className="flex gap-2 items-center">
              {d.logo_url && <img src={d.logo_url} className="w-10 h-10 rounded-md object-contain bg-white/5" alt="" />}
              <label className={`inline-flex items-center gap-2 cursor-pointer text-xs px-3 py-2 rounded-lg border border-white/10 bg-[#0a0a0f] hover:bg-white/5 ${busy ? "opacity-60" : ""}`}>
                <Upload className="h-3.5 w-3.5" /> {busy ? "…" : "Upload"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
              </label>
            </div>
          </div>
        </div>
        <Input value={d.logo_url || ""} onChange={(e) => setD({ ...d, logo_url: e.target.value })} placeholder="…or paste logo URL" className="bg-[#0a0a0f] border-white/10 text-white text-xs" />
        <div className="flex items-center gap-4">
          <label className="inline-flex items-center gap-2 text-xs text-gray-300">
            <Switch checked={d.is_visible} onCheckedChange={(v) => setD({ ...d, is_visible: v })} /> Visible
          </label>
          <div className="ml-auto flex gap-2">
            <Button size="sm" onClick={() => save(d)} className="bg-accent text-accent-foreground hover:bg-accent/90"><Save className="h-4 w-4 mr-1" /> Save</Button>
            {d.id && <Button size="sm" onClick={() => remove(d.id!)} className="bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/20"><Trash2 className="h-4 w-4" /></Button>}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Award className="h-5 w-5 text-accent" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">Partners, Awards & Certifications</h2>
            <p className="text-xs text-gray-500">Logos displayed on the Partners page and homepage grid.</p>
          </div>
        </div>
        <Button size="sm" onClick={() => setNewRow(empty((partners.at(-1)?.sort_order ?? 0) + 10))} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
          <Plus className="h-4 w-4 mr-1" /> Add
        </Button>
      </div>
      <div className="space-y-3">
        {partners.length === 0 && !newRow && <p className="text-sm text-gray-500">No partners yet.</p>}
        {partners.map((p) => <Row key={p.id} row={p} />)}
        {newRow && <Row row={newRow} />}
      </div>
    </div>
  );
};

export default ManagePartners;
