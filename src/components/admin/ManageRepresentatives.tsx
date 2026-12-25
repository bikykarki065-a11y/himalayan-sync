import { useEffect, useState } from "react";
import { Plus, Trash2, Edit3, Loader2, Upload, User, CheckCircle, Clock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { loadRepresentatives, saveRepresentatives, Representative, defaultFamilyReps } from "@/lib/representatives";

const emptyForm: Representative = {
  id: "",
  name: "",
  role: "Expeditions Lead",
  whatsapp_number: "",
  status: "Active / On Duty",
  is_active: true,
  photo_url: "",
  region: "Nepal",
  sort_order: 1,
};

const ManageRepresentatives = () => {
  const [reps, setReps] = useState<Representative[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Representative>({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchReps = async () => {
    setLoading(true);
    let local = loadRepresentatives();

    try {
      const { data } = await (supabase.from as any)("representatives")
        .select("*")
        .order("sort_order", { ascending: true });
      if (data && data.length > 0) {
        const remote = data.map((d: any) => ({
          id: d.id,
          name: d.name,
          role: d.role || d.region || "Expeditions Lead",
          whatsapp_number: d.whatsapp_number || "",
          status: d.status || (d.is_active !== false ? "Active / On Duty" : "Inactive"),
          is_active: d.is_active !== false,
          photo_url: d.photo_url,
          region: d.region,
          sort_order: d.sort_order ?? 1,
        }));

        const map = new Map<string, Representative>();
        local.forEach((r) => map.set(r.id, r));
        remote.forEach((r: Representative) => map.set(r.id, r));
        local = Array.from(map.values()).sort((a, b) => a.sort_order - b.sort_order);
      }
    } catch {}

    setReps(local);
    saveRepresentatives(local);
    setLoading(false);
  };

  useEffect(() => {
    fetchReps();
  }, []);

  const openAdd = () => {
    setEditId(null);
    setForm({
      ...emptyForm,
      id: `rep-${Date.now()}`,
      sort_order: reps.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (r: Representative) => {
    setEditId(r.id);
    setForm({ ...r });
    setModalOpen(true);
  };

  const toggleActive = async (r: Representative) => {
    const updated = reps.map((item) => (item.id === r.id ? { ...item, is_active: !item.is_active } : item));
    setReps(updated);
    saveRepresentatives(updated);
    try {
      await (supabase.from as any)("representatives").update({ is_active: !r.is_active }).eq("id", r.id);
    } catch {}
    toast.success(`${r.name} status toggled`);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    setSaving(true);
    const final: Representative = {
      ...form,
      name: form.name.trim(),
      role: form.role.trim() || "Expeditions Lead",
      whatsapp_number: form.whatsapp_number.trim(),
      status: form.status.trim() || "Active / On Duty",
      sort_order: Number(form.sort_order) || 1,
    };

    const exists = reps.some((r) => r.id === final.id);
    const nextReps = exists ? reps.map((r) => (r.id === final.id ? final : r)) : [...reps, final];
    const sorted = nextReps.sort((a, b) => a.sort_order - b.sort_order);

    setReps(sorted);
    saveRepresentatives(sorted);

    try {
      await (supabase.from as any)("representatives").upsert({
        id: final.id,
        name: final.name,
        role: final.role,
        whatsapp_number: final.whatsapp_number,
        status: final.status,
        is_active: final.is_active,
        photo_url: final.photo_url,
        region: final.region,
        sort_order: final.sort_order,
      });
    } catch {}

    setSaving(false);
    setModalOpen(false);
    toast.success(exists ? "Representative updated" : "Representative added");
  };

  const handleDelete = async (r: Representative) => {
    if (!confirm(`Delete representative "${r.name}"?`)) return;
    const updated = reps.filter((item) => item.id !== r.id);
    setReps(updated);
    saveRepresentatives(updated);
    try {
      await (supabase.from as any)("representatives").delete().eq("id", r.id);
    } catch {}
    toast.success("Representative deleted");
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111118] border border-white/10 rounded-2xl p-6">
        <div>
          <h2 className="text-xl font-bold text-white">Family Representatives &amp; WhatsApp Support</h2>
          <p className="text-xs text-gray-400 mt-1">
            Manage Shankar, Anish, Kiran, Unish, and custom family support leads. Active representatives display directly in the site-wide slide-up WhatsApp widget.
          </p>
        </div>
        <Button onClick={openAdd} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl gap-2">
          <Plus className="h-4 w-4" /> Add Representative
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20 text-gray-500">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      ) : reps.length === 0 ? (
        <div className="border border-white/10 bg-[#111118] rounded-2xl p-12 text-center text-gray-400">
          No representatives found. Click "Add Representative" to get started.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {reps.map((r) => (
            <div
              key={r.id}
              className={`bg-[#111118] border rounded-2xl p-5 flex flex-col justify-between space-y-4 ${
                r.is_active ? "border-white/10" : "border-white/5 opacity-60"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-gray-500">Order: #{r.sort_order}</span>
                  <Badge className={`text-[10px] ${r.is_active ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : "bg-amber-500/15 text-amber-400 border-amber-500/30"}`}>
                    {r.status}
                  </Badge>
                </div>

                <div className="flex items-center gap-3">
                  {r.photo_url ? (
                    <img src={r.photo_url} alt={r.name} className="w-12 h-12 rounded-full object-cover border border-white/10" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-accent font-bold">
                      {r.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-white text-base truncate">{r.name}</h3>
                    <p className="text-xs text-gray-400 truncate">{r.role}</p>
                  </div>
                </div>

                <div className="bg-[#0a0a0f] p-2.5 rounded-xl border border-white/5 text-xs">
                  <p className="text-gray-500 text-[10px]">WhatsApp Direct:</p>
                  <p className="font-mono text-emerald-400 font-semibold truncate mt-0.5">{r.whatsapp_number}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => toggleActive(r)}
                  className="h-7 text-xs text-gray-400 hover:text-white gap-1"
                >
                  {r.is_active ? <Eye className="h-3.5 w-3.5 text-emerald-400" /> : <EyeOff className="h-3.5 w-3.5 text-gray-500" />}
                  {r.is_active ? "Active" : "Inactive"}
                </Button>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEdit(r)} className="h-7 text-xs border-white/10 bg-transparent text-gray-300">
                    <Edit3 className="h-3 w-3 mr-1" /> Edit
                  </Button>
                  <Button size="sm" onClick={() => handleDelete(r)} className="h-7 px-2 bg-red-500/15 text-red-400 hover:bg-red-500/25 border border-red-500/20">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-[#111118] border-white/10 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit" : "Add"} Representative</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div>
              <Label className="text-gray-400">Full Name *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Shankar Karki"
                className="bg-[#0a0a0f] border-white/10 text-white mt-1"
              />
            </div>
            <div>
              <Label className="text-gray-400">Role / Designation *</Label>
              <Input
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="Expeditions Lead"
                className="bg-[#0a0a0f] border-white/10 text-white mt-1"
              />
            </div>
            <div>
              <Label className="text-gray-400">WhatsApp Number *</Label>
              <Input
                value={form.whatsapp_number}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                placeholder="+977 9808775138"
                className="bg-[#0a0a0f] border-white/10 text-white mt-1 font-mono"
              />
            </div>
            <div>
              <Label className="text-gray-400">Status Badge</Label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-3 py-2 text-xs mt-1"
              >
                <option value="Active / On Duty">Active / On Duty</option>
                <option value="Active">Active</option>
                <option value="On Duty">On Duty</option>
                <option value="Inactive">Inactive</option>
                <option value="On Leave / Sabbatical (Dubai)">On Leave / Sabbatical (Dubai)</option>
              </select>
            </div>
            <div>
              <Label className="text-gray-400">Display Order</Label>
              <Input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                className="bg-[#0a0a0f] border-white/10 text-white mt-1"
              />
            </div>
            <div>
              <Label className="text-gray-400">Photo URL</Label>
              <Input
                value={form.photo_url || ""}
                onChange={(e) => setForm({ ...form, photo_url: e.target.value })}
                placeholder="/himalayan-sync-photo/guide.jpg"
                className="bg-[#0a0a0f] border-white/10 text-white mt-1 text-xs"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setModalOpen(false)} className="text-gray-400">Cancel</Button>
            <Button onClick={handleSave} className="bg-accent text-accent-foreground hover:bg-accent/90" disabled={saving}>
              {saving ? "Saving…" : "Save Representative"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ManageRepresentatives;
