import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDown, ArrowUp, Loader2, Pencil, Plus, Save, Trash2, Upload, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import type { AlpineGuide } from "@/components/GuideCard";

type Draft = {
  id?: string;
  name: string;
  role: string;
  experience_badge: string;
  photo_url: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  display_order: number;
};

const emptyDraft: Draft = {
  name: "",
  role: "",
  experience_badge: "",
  photo_url: "",
  facebook_url: "",
  instagram_url: "",
  linkedin_url: "",
  display_order: 0,
};

const guidesTable = () => (supabase.from as any)("alpine_guides");

const ManageAlpineGuides = () => {
  const [guides, setGuides] = useState<AlpineGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await guidesTable()
      .select("*")
      .order("display_order", { ascending: true });
    if (error) toast.error(error.message);
    setGuides(((data ?? []) as AlpineGuide[]));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setDraft(emptyDraft);
    setShowForm(false);
  };

  const startNew = () => {
    setDraft({ ...emptyDraft, display_order: (guides[guides.length - 1]?.display_order ?? 0) + 1 });
    setShowForm(true);
  };

  const startEdit = (g: AlpineGuide) => {
    setDraft({
      id: g.id,
      name: g.name,
      role: g.role,
      experience_badge: g.experience_badge ?? "",
      photo_url: g.photo_url ?? "",
      facebook_url: g.facebook_url ?? "",
      instagram_url: g.instagram_url ?? "",
      linkedin_url: g.linkedin_url ?? "",
      display_order: g.display_order ?? 0,
    });
    setShowForm(true);
  };

  const uploadPhoto = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `guides/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("alpine-guides").upload(path, file, {
        cacheControl: "3600", upsert: false,
      });
      if (error) throw error;
      const { data } = supabase.storage.from("alpine-guides").getPublicUrl(path);
      setDraft((d) => ({ ...d, photo_url: data.publicUrl }));
      toast.success("Photo uploaded");
    } catch (e: any) {
      toast.error(e.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!draft.name.trim() || !draft.role.trim()) {
      toast.error("Name and role are required");
      return;
    }
    setSaving(true);
    const payload = {
      name: draft.name.trim(),
      role: draft.role.trim(),
      experience_badge: draft.experience_badge.trim(),
      photo_url: draft.photo_url.trim() || null,
      facebook_url: draft.facebook_url.trim() || null,
      instagram_url: draft.instagram_url.trim() || null,
      linkedin_url: draft.linkedin_url.trim() || null,
      display_order: draft.display_order,
    };
    const query = draft.id
      ? guidesTable().update(payload).eq("id", draft.id)
      : guidesTable().insert(payload);
    const { error } = await query;
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(draft.id ? "Guide updated" : "Guide added");
    resetForm();
    load();
  };

  const remove = async (g: AlpineGuide) => {
    if (!confirm(`Delete ${g.name}?`)) return;
    const { error } = await guidesTable().delete().eq("id", g.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Guide deleted");
    load();
  };

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= guides.length) return;
    const a = guides[index];
    const b = guides[target];
    const { error: e1 } = await guidesTable().update({ display_order: b.display_order }).eq("id", a.id);
    const { error: e2 } = await guidesTable().update({ display_order: a.display_order }).eq("id", b.id);
    if (e1 || e2) { toast.error((e1 || e2)!.message); return; }
    load();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Alpine Guides</h2>
          <p className="text-xs text-gray-400">Manage the guides shown in the Alpine Guides section on About.</p>
        </div>
        <Button onClick={startNew} className="gap-1.5"><Plus className="h-4 w-4" /> Add Guide</Button>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{draft.id ? "Edit Guide" : "New Guide"}</h3>
            <button onClick={resetForm} className="text-gray-400 hover:text-white"><X className="h-4 w-4" /></button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Photo</Label>
              <div className="flex items-center gap-3">
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-white/10 border border-white/10 flex items-center justify-center">
                  {draft.photo_url ? (
                    <img src={draft.photo_url} alt="" className="w-full h-full object-cover" />
                  ) : <span className="text-[10px] text-gray-500">No photo</span>}
                </div>
                <div className="flex flex-col gap-2">
                  <Button type="button" size="sm" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading} className="gap-1.5">
                    {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                    Upload
                  </Button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])}
                  />
                </div>
              </div>
              <Input placeholder="…or paste image URL" value={draft.photo_url} onChange={(e) => setDraft((d) => ({ ...d, photo_url: e.target.value }))} />
            </div>

            <div className="space-y-2">
              <Label>Display Order</Label>
              <Input type="number" value={draft.display_order} onChange={(e) => setDraft((d) => ({ ...d, display_order: Number(e.target.value) || 0 }))} />
              <Label>Name</Label>
              <Input value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />
              <Label>Role</Label>
              <Input value={draft.role} onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))} />
              <Label>Experience Badge</Label>
              <Input placeholder="e.g. 10+ Years Exp" value={draft.experience_badge} onChange={(e) => setDraft((d) => ({ ...d, experience_badge: e.target.value }))} />
            </div>

            <div className="space-y-2">
              <Label>Facebook URL</Label>
              <Input value={draft.facebook_url} onChange={(e) => setDraft((d) => ({ ...d, facebook_url: e.target.value }))} />
              <Label>Instagram URL</Label>
              <Input value={draft.instagram_url} onChange={(e) => setDraft((d) => ({ ...d, instagram_url: e.target.value }))} />
              <Label>LinkedIn URL</Label>
              <Input value={draft.linkedin_url} onChange={(e) => setDraft((d) => ({ ...d, linkedin_url: e.target.value }))} />
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
            <Button onClick={save} disabled={saving} className="gap-1.5">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {draft.id ? "Save Changes" : "Add Guide"}
            </Button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-gray-400"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</div>
      ) : guides.length === 0 ? (
        <div className="text-center py-12 text-gray-500 border border-dashed border-white/10 rounded-xl">
          No guides yet. Click "Add Guide" to create your first one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {guides.map((g, i) => (
            <div key={g.id} className="rounded-xl border border-white/10 bg-white/5 p-4 flex gap-4">
              <div className="w-20 h-20 rounded-lg overflow-hidden bg-white/10 flex-shrink-0">
                {g.photo_url ? (
                  <img src={g.photo_url} alt={g.name} className="w-full h-full object-cover" />
                ) : <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-500">No photo</div>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{g.name}</p>
                    <p className="text-xs text-gray-400 truncate">{g.role}</p>
                    {g.experience_badge && (
                      <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                        {g.experience_badge}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <button className="text-gray-400 hover:text-white disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                    <button className="text-gray-400 hover:text-white disabled:opacity-30" disabled={i === guides.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => startEdit(g)} className="gap-1.5"><Pencil className="h-3.5 w-3.5" /> Edit</Button>
                  <Button size="sm" variant="outline" onClick={() => remove(g)} className="gap-1.5 text-red-400 hover:text-red-300"><Trash2 className="h-3.5 w-3.5" /> Delete</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageAlpineGuides;
