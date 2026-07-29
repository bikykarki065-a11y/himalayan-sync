import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Edit3, Trash2, MapPin, Loader2, Image } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { hasLocalAdminAccess } from "@/lib/adminBypass";
import { toast } from "sonner";

interface Destination {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  region_tag: string;
  created_at: string;
}

const AdminDestinations = () => {
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Destination | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Destination | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ name: "", slug: "", description: "", region_tag: "", image_url: "" });

  const updateField = useCallback((field: string, value: string) => {
    setForm(prev => {
      const updated = { ...prev, [field]: value };
      if (field === "name") {
        updated.slug = value.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
      }
      return updated;
    });
  }, []);

  useEffect(() => {
    if (!hasLocalAdminAccess()) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!session) navigate("/admin/login");
      }).catch(() => {});
    }

    fetchDestinations();
  }, [navigate]);

  const fetchDestinations = async () => {
    const { data, error } = await (supabase.from as any)("destinations").select("*").order("name");
    if (error) toast.error("Failed to load destinations");
    else setDestinations((data as Destination[]) || []);
    setLoading(false);
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ name: "", slug: "", description: "", region_tag: "", image_url: "" });
    setModalOpen(true);
  };

  const openEdit = (d: Destination) => {
    setEditing(d);
    setForm({ name: d.name, slug: d.slug, description: d.description, region_tag: d.region_tag, image_url: d.image_url || "" });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.slug || !form.region_tag) {
      toast.error("Name, slug, and region tag are required");
      return;
    }
    setSaving(true);
    if (editing) {
      const { error } = await (supabase.from as any)("destinations").update({
        name: form.name, slug: form.slug, description: form.description,
        region_tag: form.region_tag, image_url: form.image_url || null,
      }).eq("id", editing.id);
      if (error) toast.error("Failed to update");
      else toast.success("Destination updated!");
    } else {
      const { error } = await (supabase.from as any)("destinations").insert({
        name: form.name, slug: form.slug, description: form.description,
        region_tag: form.region_tag, image_url: form.image_url || null,
      });
      if (error) toast.error("Failed to add: " + error.message);
      else toast.success("Destination added!");
    }
    setSaving(false);
    setModalOpen(false);
    fetchDestinations();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const { error } = await (supabase.from as any)("destinations").delete().eq("id", deleteTarget.id);
    if (error) toast.error("Failed to delete");
    else toast.success("Destination deleted");
    setDeleteTarget(null);
    fetchDestinations();
  };

  const inputClass = "bg-[#0a0a0f] border-white/10 text-white placeholder:text-gray-600 rounded-xl";

  return (
    <AdminLayout
      title="Destination Manager"
      icon={<MapPin className="h-5 w-5 text-accent" />}
      actions={
        <Button onClick={openAdd} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl gap-2">
          <Plus className="h-4 w-4" /> Add
        </Button>
      }
    >
      <div className="max-w-4xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-gray-500" /></div>
        ) : destinations.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <MapPin className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No destinations yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence>
              {destinations.map(d => (
                <motion.div key={d.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-[#111118] border border-white/5 rounded-2xl overflow-hidden group">
                  <div className="h-40 bg-white/5 relative">
                    {d.image_url ? (
                      <img src={d.image_url} alt={d.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Image className="h-8 w-8 text-gray-600" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(d)} className="h-8 w-8 p-0 bg-black/50 text-white hover:bg-black/70">
                        <Edit3 className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(d)} className="h-8 w-8 p-0 bg-black/50 text-red-400 hover:bg-black/70">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-lg mb-1">{d.name}</h3>
                    <p className="text-xs text-gray-500 mb-2">{d.region_tag} · /{d.slug}</p>
                    {d.description && <p className="text-sm text-gray-400 line-clamp-2">{d.description}</p>}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={() => setModalOpen(false)}>
        <DialogContent className="bg-[#1a1a24] border-white/10 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit" : "Add"} Destination</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase">Name *</label>
              <Input value={form.name} onChange={e => updateField("name", e.target.value)} className={inputClass} placeholder="e.g. Everest Region" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase">Slug</label>
              <Input value={form.slug} onChange={e => updateField("slug", e.target.value)} className={inputClass} />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase">Region Tag *</label>
              <Input value={form.region_tag} onChange={e => updateField("region_tag", e.target.value)} className={inputClass} placeholder="e.g. Everest" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase">Description</label>
              <textarea value={form.description} onChange={e => updateField("description", e.target.value)} rows={3} className="w-full bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-3 py-2 text-sm" placeholder="Region description..." />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase">Image URL</label>
              <Input value={form.image_url} onChange={e => updateField("image_url", e.target.value)} className={inputClass} placeholder="https://..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setModalOpen(false)} className="text-gray-400">Cancel</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-accent text-accent-foreground hover:bg-accent/90">
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="bg-[#1a1a24] border-white/10 text-white">
          <DialogHeader>
            <DialogTitle className="text-red-400">Delete Destination</DialogTitle>
          </DialogHeader>
          <p className="text-gray-400 text-sm">Permanently delete <span className="text-white font-medium">{deleteTarget?.name}</span>?</p>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setDeleteTarget(null)} className="text-gray-400">Cancel</Button>
            <Button onClick={confirmDelete} className="bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30">Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminDestinations;
