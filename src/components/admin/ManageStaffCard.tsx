import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Users, ExternalLink, Phone, Upload } from "lucide-react";

interface StaffProfile {
  id: string;
  full_name: string;
  post: string;
  bio: string;
  experience: string;
  profile_image_url: string | null;
  phone?: string | null;
}

const EMPTY = { full_name: "", post: "", certifications: "", profile_image_url: "", phone: "", bio: "" };

const ManageStaffCard = () => {
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await (supabase.from as any)("staff_profiles").select("*").order("sort_order", { ascending: true });
    setStaff((data as StaffProfile[]) ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditId(null); setForm({ ...EMPTY }); setOpen(true); };
  const openEdit = (s: StaffProfile) => {
    setEditId(s.id);
    setForm({
      full_name: s.full_name, post: s.post,
      certifications: s.experience || "",
      profile_image_url: s.profile_image_url || "",
      phone: s.phone || "", bio: s.bio || "",
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.full_name.trim()) return toast.error("Name required");
    const payload = {
      full_name: form.full_name, post: form.post,
      experience: form.certifications, bio: form.bio,
      profile_image_url: form.profile_image_url || null, phone: form.phone || null,
    };
    try {
      const res = editId
        ? await (supabase.from as any)("staff_profiles").update(payload).eq("id", editId)
        : await (supabase.from as any)("staff_profiles").insert({ ...payload, role: "guide", is_visible: true });
      if (res.error) throw res.error;
      toast.success(editId ? "Team member updated" : "Team member added");
      setOpen(false); load();
    } catch (e: any) {
      toast.error(e.message || "Failed to save");
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this team member?")) return;
    const { error } = await (supabase.from as any)("staff_profiles").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Removed"); load();
  };

  const onUpload = async (file: File) => {
    const path = `staff/${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    const { error } = await supabase.storage.from("public-media").upload(path, file, { upsert: true });
    if (error) {
      const reader = new FileReader();
      reader.onload = () => setForm((p) => ({ ...p, profile_image_url: String(reader.result || "") }));
      reader.readAsDataURL(file); return;
    }
    const { data: pub } = supabase.storage.from("public-media").getPublicUrl(path);
    setForm((p) => ({ ...p, profile_image_url: pub.publicUrl }));
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Users className="h-5 w-5 text-accent" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">Manage Core Staff & Guides</h2>
            <p className="text-xs text-gray-500">Add, edit, or remove team members shown on About.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/staff" className="text-xs text-accent inline-flex items-center gap-1 hover:underline">
            Full manager <ExternalLink className="h-3 w-3" />
          </Link>
          <Button size="sm" onClick={openNew} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
            <Plus className="h-4 w-4 mr-1" /> Add Team Member
          </Button>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : staff.length === 0 ? (
        <p className="text-sm text-gray-500">No team members yet — click <span className="text-accent">Add Team Member</span>.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {staff.map((s) => (
            <div key={s.id} className="rounded-xl border border-white/10 bg-[#0a0a0f] p-4 flex gap-3">
              <div className="w-14 h-14 rounded-lg bg-white/5 overflow-hidden flex-shrink-0">
                {s.profile_image_url ? (
                  <img src={s.profile_image_url} alt={s.full_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-600"><Users className="h-5 w-5" /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold truncate">{s.full_name}</p>
                <p className="text-[11px] text-gray-500 truncate">{s.post}</p>
                {s.phone && <p className="text-[11px] text-emerald-400 inline-flex items-center gap-1 mt-1"><Phone className="h-3 w-3" />{s.phone}</p>}
                <div className="flex gap-1 mt-2">
                  <button onClick={() => openEdit(s)} className="p-1.5 rounded-md bg-white/5 hover:bg-white/10 text-gray-300"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => remove(s.id)} className="p-1.5 rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-[#0f0f17] border-white/10 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Team Member" : "Add Team Member"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs text-gray-400">Full Name</Label>
              <Input value={form.full_name} onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                className="bg-[#0a0a0f] border-white/10 text-white" /></div>
            <div><Label className="text-xs text-gray-400">Role / Position</Label>
              <Input value={form.post} onChange={(e) => setForm((p) => ({ ...p, post: e.target.value }))}
                placeholder="Senior Sherpa Guide" className="bg-[#0a0a0f] border-white/10 text-white" /></div>
            <div><Label className="text-xs text-gray-400">Certifications (comma-separated tags)</Label>
              <Input value={form.certifications} onChange={(e) => setForm((p) => ({ ...p, certifications: e.target.value }))}
                placeholder="NMA Licensed, Wilderness First Responder" className="bg-[#0a0a0f] border-white/10 text-white" /></div>
            <div><Label className="text-xs text-gray-400">WhatsApp Contact Number</Label>
              <Input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+977 98xxxxxxxx" className="bg-[#0a0a0f] border-white/10 text-white" /></div>
            <div>
              <Label className="text-xs text-gray-400">Profile Photo</Label>
              <div className="flex gap-2 items-center">
                {form.profile_image_url && <img src={form.profile_image_url} className="w-10 h-10 rounded-md object-cover" alt="" />}
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs px-3 py-2 rounded-lg border border-white/10 bg-[#0a0a0f] hover:bg-white/5">
                  <Upload className="h-3.5 w-3.5" /> Upload
                  <input type="file" accept="image/*" className="hidden"
                    onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
                </label>
                <Input value={form.profile_image_url} onChange={(e) => setForm((p) => ({ ...p, profile_image_url: e.target.value }))}
                  placeholder="…or URL" className="bg-[#0a0a0f] border-white/10 text-white text-xs flex-1" />
              </div>
            </div>
            <div><Label className="text-xs text-gray-400">Short Bio (optional)</Label>
              <Textarea rows={3} value={form.bio} onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                className="bg-[#0a0a0f] border-white/10 text-white" /></div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save} className="bg-accent text-accent-foreground hover:bg-accent/90">
              {editId ? "Save Changes" : "Add Member"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ManageStaffCard;
