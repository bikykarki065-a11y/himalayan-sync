import { useEffect, useState } from "react";
import { Plus, Trash2, Edit3, Loader2, Upload, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Representative {
  id: string;
  name: string;
  whatsapp_number: string | null;
  photo_url: string | null;
  region: string | null;
  sort_order: number;
}

const emptyForm = {
  name: "",
  whatsapp_number: "",
  photo_url: "",
  region: "Nepal",
  sort_order: 0,
};

const ManageRepresentatives = () => {
  const [reps, setReps] = useState<Representative[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { fetchReps(); }, []);

  const fetchReps = async () => {
    setLoading(true);
    const { data, error } = await (supabase.from as any)("representatives")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) toast.error("Failed to load representatives");
    else setReps((data as Representative[]) || []);
    setLoading(false);
  };

  const openAdd = () => {
    setEditId(null);
    setForm({ ...emptyForm, sort_order: reps.length });
    setModalOpen(true);
  };

  const openEdit = (r: Representative) => {
    setEditId(r.id);
    setForm({
      name: r.name,
      whatsapp_number: r.whatsapp_number || "",
      photo_url: r.photo_url || "",
      region: r.region || "Nepal",
      sort_order: r.sort_order ?? 0,
    });
    setModalOpen(true);
  };

  const STORAGE_BUCKET = "adventure-images";

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `representatives/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file);
      if (error) {
        console.error("[ManageRepresentatives] Storage upload failed", {
          bucket: STORAGE_BUCKET,
          path,
          message: error.message,
          error,
        });
        const isBucketMissing = /bucket.*not.*found/i.test(error.message);
        toast.error(
          isBucketMissing ? "Storage bucket missing" : `Upload failed: ${error.message}`,
          {
            description: isBucketMissing
              ? `The "${STORAGE_BUCKET}" bucket was not found. Create a public bucket named "${STORAGE_BUCKET}", or just paste a direct image URL in the field below.`
              : `${error.message} — you can paste a direct image URL instead. Your form data has been preserved.`,
            duration: 8000,
          }
        );
        return; // keep form state intact
      }
      const { data: urlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
      setForm((f) => ({ ...f, photo_url: urlData.publicUrl }));
      toast.success("Photo uploaded!");
    } catch (err: any) {
      console.error("[ManageRepresentatives] Unexpected upload error", err);
      toast.error("Unexpected upload error", {
        description: `${err?.message ?? "Unknown error"}. Form state preserved — please verify Supabase Storage bucket "${STORAGE_BUCKET}" exists and is public.`,
        duration: 8000,
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      whatsapp_number: form.whatsapp_number.trim() || null,
      photo_url: form.photo_url.trim() || null,
      region: form.region.trim() || "Nepal",
      sort_order: Number(form.sort_order) || 0,
    };

    if (editId) {
      const { error } = await (supabase.from as any)("representatives").update(payload).eq("id", editId);
      if (error) toast.error("Failed to update: " + error.message);
      else toast.success("Representative updated!");
    } else {
      const { error } = await (supabase.from as any)("representatives").insert(payload);
      if (error) toast.error("Failed to create: " + error.message);
      else toast.success("Representative added!");
    }
    setSaving(false);
    setModalOpen(false);
    fetchReps();
  };

  const handleDelete = async (r: Representative) => {
    if (!confirm(`Delete representative "${r.name}"?`)) return;
    const { error } = await (supabase.from as any)("representatives").delete().eq("id", r.id);
    if (error) toast.error("Failed to delete: " + error.message);
    else {
      toast.success("Representative deleted");
      fetchReps();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Representatives</h2>
          <p className="text-sm text-muted-foreground">Manage the "Speak with our representative" footer cards.</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4 mr-2" />Add Representative
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : reps.length === 0 ? (
        <div className="border rounded-lg p-12 text-center text-muted-foreground">
          No representatives yet. Click "Add Representative" to get started.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reps.map((r) => (
            <div key={r.id} className="border rounded-lg p-4 bg-card flex gap-3">
              <div className="h-14 w-14 rounded-full bg-muted border flex items-center justify-center overflow-hidden shrink-0">
                {r.photo_url ? (
                  <img src={r.photo_url} alt={r.name} className="h-full w-full object-cover" />
                ) : (
                  <User className="h-6 w-6 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">{r.region}</p>
                <p className="font-semibold truncate">{r.name}</p>
                <p className="text-sm text-muted-foreground truncate">{r.whatsapp_number || "—"}</p>
                <p className="text-xs text-muted-foreground mt-1">Order: {r.sort_order}</p>
              </div>
              <div className="flex flex-col gap-1">
                <Button size="icon" variant="ghost" onClick={() => openEdit(r)}><Edit3 className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => handleDelete(r)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit" : "Add"} Representative</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Sujan" />
            </div>
            <div>
              <Label>WhatsApp Number</Label>
              <Input
                value={form.whatsapp_number}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                placeholder="+977 9851233710"
              />
              <p className="text-xs text-muted-foreground mt-1">Include country code. Non-digits are stripped for the wa.me link.</p>
            </div>
            <div>
              <Label>Region / Country</Label>
              <Input value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} placeholder="Nepal" />
            </div>
            <div>
              <Label>Sort Order</Label>
              <Input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label>Profile Photo</Label>
              <div className="flex items-center gap-3 mt-1">
                <div className="h-14 w-14 rounded-full bg-muted border flex items-center justify-center overflow-hidden shrink-0">
                  {form.photo_url ? (
                    <img src={form.photo_url} alt="preview" className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>
                <label className="flex-1">
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                  <div className="border border-dashed rounded-lg px-3 py-2 cursor-pointer text-sm text-center hover:bg-muted">
                    {uploading ? (
                      <span className="flex items-center justify-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />Uploading…</span>
                    ) : (
                      <span className="flex items-center justify-center gap-2"><Upload className="h-4 w-4" />Upload image</span>
                    )}
                  </div>
                </label>
              </div>
              <Input
                className="mt-2"
                placeholder="…or paste image URL (https://…)"
                value={form.photo_url}
                onChange={(e) => setForm({ ...form, photo_url: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || uploading}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Representative
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ManageRepresentatives;
