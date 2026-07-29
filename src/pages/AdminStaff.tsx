import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Users, Loader2, Shield, Edit3, Eye, EyeOff, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import AdminLayout from "@/components/AdminLayout";

interface StaffProfile {
  id: string;
  user_id: string | null;
  full_name: string;
  post: string;
  bio: string;
  experience: string;
  profile_image_url: string | null;
  role: string;
  is_visible: boolean;
  sort_order: number;
  phone?: string | null;
}

const emptyForm = {
  full_name: "",
  post: "",
  bio: "",
  experience: "",
  profile_image_url: "",
  role: "user" as string,
  is_visible: true,
  phone: "",
};

const AdminStaff = () => {
  const navigate = useNavigate();
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<StaffProfile | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { fetchStaff(); }, []);

  const fetchStaff = async () => {
    setLoading(true);
    const { data, error } = await (supabase.from as any)("staff_profiles")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) toast.error("Failed to load staff");
    else setStaff(data || []);
    setLoading(false);
  };

  const openAdd = () => {
    setEditId(null);
    setForm({ ...emptyForm });
    setModalOpen(true);
  };

  const openEdit = (s: StaffProfile) => {
    setEditId(s.id);
    setForm({
      full_name: s.full_name,
      post: s.post,
      bio: s.bio,
      experience: s.experience,
      profile_image_url: s.profile_image_url || "",
      role: s.role,
      is_visible: s.is_visible,
      phone: s.phone || "",
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `staff/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("adventure-images").upload(path, file);
    if (error) { toast.error("Upload failed"); setUploading(false); return; }
    const { data: urlData } = supabase.storage.from("adventure-images").getPublicUrl(path);
    setForm((f) => ({ ...f, profile_image_url: urlData.publicUrl }));
    setUploading(false);
    toast.success("Image uploaded!");
  };

  const handleSave = async () => {
    if (!form.full_name.trim()) { toast.error("Name is required"); return; }
    setSaving(true);
    const payload = {
      full_name: form.full_name,
      post: form.post,
      bio: form.bio,
      experience: form.experience,
      profile_image_url: form.profile_image_url || null,
      role: form.role as any,
      is_visible: form.is_visible,
      phone: form.phone || "",
    };

    if (editId) {
      const { error } = await (supabase.from as any)("staff_profiles").update(payload).eq("id", editId);
      if (error) toast.error("Failed to update");
      else toast.success("Staff updated!");
    } else {
      const { error } = await (supabase.from as any)("staff_profiles").insert(payload);
      if (error) toast.error("Failed to add staff");
      else toast.success("Staff member added!");
    }
    setSaving(false);
    setModalOpen(false);
    fetchStaff();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { error } = await (supabase.from as any)("staff_profiles").delete().eq("id", deleteTarget.id);
    if (error) toast.error("Failed to delete");
    else toast.success("Staff removed");
    setDeleteTarget(null);
    fetchStaff();
  };

  const toggleVisibility = async (s: StaffProfile) => {
    const { error } = await (supabase.from as any)("staff_profiles")
      .update({ is_visible: !s.is_visible })
      .eq("id", s.id);
    if (error) toast.error("Failed to update");
    else {
      toast.success(s.is_visible ? "Hidden from About page" : "Visible on About page");
      fetchStaff();
    }
  };

  const roleBadge: Record<string, string> = {
    admin: "bg-red-500/15 text-red-400 border-red-500/20",
    moderator: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    user: "bg-green-500/15 text-green-400 border-green-500/20",
  };

  return (
    <AdminLayout
      title="Staff Management"
      icon={<Users className="h-5 w-5 text-accent" />}
      actions={
        <Button onClick={openAdd} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl gap-2">
          <Plus className="h-4 w-4" /> Add Staff
        </Button>
      }
    >
      <div className="max-w-5xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-gray-500" /></div>
        ) : staff.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <Users className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No staff profiles yet. Add your first team member!</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {staff.map((s) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden group"
              >
                {/* Image */}
                <div className="aspect-square relative overflow-hidden bg-white/5">
                  {s.profile_image_url ? (
                    <img src={s.profile_image_url} alt={s.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Users className="h-16 w-16 text-gray-700" />
                    </div>
                  )}
                  {!s.is_visible && (
                    <div className="absolute top-3 left-3 bg-black/70 text-gray-400 text-[10px] px-2 py-1 rounded-full flex items-center gap-1">
                      <EyeOff className="h-3 w-3" /> Hidden
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full border ${roleBadge[s.role] || roleBadge.user}`}>
                      {s.role}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5">
                  <h3 className="font-bold text-white text-lg">{s.full_name}</h3>
                  <p className="text-accent text-sm font-medium">{s.post}</p>
                  {s.experience && <p className="text-gray-500 text-xs mt-1">{s.experience}</p>}
                  {s.bio && <p className="text-gray-400 text-sm mt-2 line-clamp-2">{s.bio}</p>}

                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/5">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(s)} className="text-gray-400 hover:text-white hover:bg-white/5 gap-1 text-xs">
                      <Edit3 className="h-3 w-3" /> Edit
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => toggleVisibility(s)} className="text-gray-400 hover:text-white hover:bg-white/5 gap-1 text-xs">
                      {s.is_visible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      {s.is_visible ? "Hide" : "Show"}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(s)} className="text-gray-400 hover:text-red-400 hover:bg-red-500/10 ml-auto">
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="bg-[#12121a]/95 backdrop-blur-2xl border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editId ? "Edit Staff Member" : "Add Staff Member"}
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Full Name *</label>
              <Input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="bg-white/5 border-white/10 text-white rounded-xl"
                placeholder="Pemba Sherpa"
              />
            </div>

            {/* Post/Title */}
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Post / Title</label>
              <Input
                value={form.post}
                onChange={(e) => setForm({ ...form, post: e.target.value })}
                className="bg-white/5 border-white/10 text-white rounded-xl"
                placeholder="Founder & Lead Guide"
              />
            </div>

            {/* Experience */}
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Experience</label>
              <Input
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                className="bg-white/5 border-white/10 text-white rounded-xl"
                placeholder="20+ years guiding"
              />
            </div>

            {/* Role */}
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Permission Role</label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1a24] border-white/10 text-white">
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="moderator">Staff / Guide</SelectItem>
                  <SelectItem value="user">Team Member</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* WhatsApp Number */}
            <div className="space-y-1 col-span-full">
              <label className="text-xs text-gray-500 uppercase tracking-wider">WhatsApp Number (with country code)</label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="bg-white/5 border-white/10 text-white rounded-xl"
                placeholder="+9779808775138"
              />
              <p className="text-[10px] text-gray-500">Shown as a WhatsApp chat button on the team card. Leave blank to hide.</p>
            </div>

            {/* Bio - full width */}
            <div className="space-y-1 col-span-full">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Short Bio</label>
              <Textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="bg-white/5 border-white/10 text-white rounded-xl resize-none"
                rows={3}
                placeholder="Born in Namche Bazaar with 20+ years guiding the world's highest peaks."
              />
            </div>

            {/* Profile Image */}
            <div className="space-y-1 col-span-full">
              <label className="text-xs text-gray-500 uppercase tracking-wider">Profile Image</label>
              <div className="flex items-center gap-4">
                {form.profile_image_url && (
                  <img src={form.profile_image_url} alt="" className="w-16 h-16 rounded-xl object-cover" />
                )}
                <div className="flex-1">
                  <Input
                    value={form.profile_image_url}
                    onChange={(e) => setForm({ ...form, profile_image_url: e.target.value })}
                    className="bg-white/5 border-white/10 text-white rounded-xl text-sm mb-2"
                    placeholder="https://... or upload below"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-gray-400 hover:text-white hover:bg-white/10 transition-all">
                    <Upload className="h-3 w-3" />
                    {uploading ? "Uploading..." : "Upload Photo"}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                  </label>
                </div>
              </div>
            </div>

            {/* Visibility toggle */}
            <div className="col-span-full flex items-center gap-3">
              <button
                onClick={() => setForm({ ...form, is_visible: !form.is_visible })}
                className={`w-10 h-5 rounded-full transition-colors ${form.is_visible ? "bg-accent" : "bg-gray-700"}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white transform transition-transform ${form.is_visible ? "translate-x-5" : "translate-x-0.5"}`} />
              </button>
              <span className="text-sm text-gray-400">Show on About Us page</span>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button variant="ghost" onClick={() => setModalOpen(false)} className="text-gray-400">Cancel</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
              {saving ? "Saving..." : editId ? "Update" : "Add Staff"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="bg-[#1a1a24] border-white/10 text-white">
          <DialogHeader>
            <DialogTitle className="text-red-400">Remove {deleteTarget?.full_name}?</DialogTitle>
          </DialogHeader>
          <p className="text-gray-400 text-sm">This will permanently remove this staff profile and their About Us card.</p>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setDeleteTarget(null)} className="text-gray-400">Cancel</Button>
            <Button onClick={handleDelete} className="bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30">Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminStaff;
