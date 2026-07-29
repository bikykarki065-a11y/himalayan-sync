import { useState } from "react";
import { Share2, Plus, Trash2, GripVertical, Eye, EyeOff, Save, ExternalLink } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useSocialLinks, type SocialLink } from "@/hooks/useSocialLinks";
import SocialIcon, { resolveIconName } from "@/components/SocialIcon";

const platformPresets = [
  { name: "Facebook", icon: "Facebook" },
  { name: "Facebook Group", icon: "Users" },
  { name: "WhatsApp", icon: "MessageCircle" },
  { name: "Instagram", icon: "Instagram" },
  { name: "TikTok", icon: "Music2" },
  { name: "YouTube", icon: "Youtube" },
  { name: "X", icon: "Twitter" },
  { name: "Threads", icon: "AtSign" },
  { name: "Pinterest", icon: "Image" },
];


const AdminSocial = () => {
  const { links, loading } = useSocialLinks(true);
  const [editTarget, setEditTarget] = useState<SocialLink | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SocialLink | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ platform_name: "", url: "", icon_name: "" });

  const openAdd = () => {
    setForm({ platform_name: "", url: "", icon_name: "" });
    setShowAdd(true);
  };

  const openEdit = (link: SocialLink) => {
    setForm({ platform_name: link.platform_name, url: link.url, icon_name: link.icon_name });
    setEditTarget(link);
  };

  const usePreset = (p: { name: string; icon: string }) => {
    setForm((f) => ({ ...f, platform_name: p.name, icon_name: p.icon }));
  };

  const saveAdd = async () => {
    if (!form.platform_name.trim() || !form.url.trim()) {
      toast.error("Name and URL are required");
      return;
    }
    const nextOrder = (links[links.length - 1]?.sort_order || 0) + 1;
    const { error } = await (supabase.from as any)("social_links").insert({
      platform_name: form.platform_name.trim(),
      url: form.url.trim(),
      icon_name: resolveIconName(form.icon_name || form.platform_name),
      sort_order: nextOrder,
    });
    if (error) toast.error("Failed to add link");
    else { toast.success("Social link added"); setShowAdd(false); }
  };

  const saveEdit = async () => {
    if (!editTarget) return;
    if (!form.platform_name.trim() || !form.url.trim()) {
      toast.error("Name and URL are required");
      return;
    }
    const { error } = await (supabase.from as any)("social_links").update({
      platform_name: form.platform_name.trim(),
      url: form.url.trim(),
      icon_name: resolveIconName(form.icon_name || form.platform_name),
    }).eq("id", editTarget.id);
    if (error) toast.error("Failed to save");
    else { toast.success("Updated"); setEditTarget(null); }
  };

  const toggleVisible = async (link: SocialLink) => {
    const { error } = await (supabase.from as any)("social_links")
      .update({ is_visible: !link.is_visible })
      .eq("id", link.id);
    if (error) toast.error("Failed to update");
    else toast.success(link.is_visible ? "Hidden from public site" : "Now visible on public site");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const { error } = await (supabase.from as any)("social_links").delete().eq("id", deleteTarget.id);
    if (error) toast.error("Failed to delete");
    else toast.success("Link deleted");
    setDeleteTarget(null);
  };

  return (
    <AdminLayout
      title="Social Settings"
      icon={<Share2 className="h-5 w-5 text-accent" />}
      actions={
        <Button onClick={openAdd} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl gap-2">
          <Plus className="h-4 w-4" /> Add Platform
        </Button>
      }
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="bg-[#111118] border border-white/5 rounded-2xl p-4 sm:p-6 mb-6">
          <p className="text-sm text-gray-400">
            Manage social media links shown in the footer and contact page. Toggle visibility to hide a link without deleting it.
          </p>
        </div>

        {loading ? (
          <div className="text-center text-gray-500 py-12">Loading…</div>
        ) : links.length === 0 ? (
          <div className="text-center py-16 bg-[#111118] border border-white/5 rounded-2xl">
            <Share2 className="h-10 w-10 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400 mb-4">No social links yet.</p>
            <Button onClick={openAdd} className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2">
              <Plus className="h-4 w-4" /> Add your first platform
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {links.map((link) => (
              <div
                key={link.id}
                className={`bg-[#111118] border border-white/5 rounded-2xl p-4 transition-all ${
                  !link.is_visible ? "opacity-60" : ""
                }`}
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  <GripVertical className="h-4 w-4 text-gray-600 hidden sm:block flex-shrink-0" />
                  <div className="w-11 h-11 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                    <SocialIcon name={link.icon_name} className="h-5 w-5 text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white truncate">{link.platform_name}</p>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-gray-500 hover:text-accent flex items-center gap-1 truncate"
                    >
                      <span className="truncate">{link.url}</span>
                      <ExternalLink className="h-3 w-3 flex-shrink-0" />
                    </a>
                  </div>

                  <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                    <div className="hidden sm:flex items-center gap-2 mr-2">
                      <Switch
                        checked={link.is_visible}
                        onCheckedChange={() => toggleVisible(link)}
                        aria-label="Toggle visibility"
                      />
                      <span className="text-xs text-gray-500 w-10">
                        {link.is_visible ? "Shown" : "Hidden"}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleVisible(link)}
                      className="sm:hidden h-9 w-9 p-0 text-gray-400 hover:text-accent hover:bg-accent/10"
                      aria-label="Toggle visibility"
                    >
                      {link.is_visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEdit(link)}
                      className="h-9 px-3 text-gray-400 hover:text-white hover:bg-white/5"
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteTarget(link)}
                      className="h-9 w-9 p-0 text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={showAdd || !!editTarget} onOpenChange={(o) => { if (!o) { setShowAdd(false); setEditTarget(null); } }}>
        <DialogContent className="bg-[#1a1a24] border-white/10 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>{editTarget ? "Edit Platform" : "Add Platform"}</DialogTitle>
            <DialogDescription className="text-gray-400">
              The icon is auto-matched from the platform name (e.g. "Twitter" → X icon).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {!editTarget && (
              <div className="space-y-2">
                <label className="text-xs text-gray-500 uppercase">Quick presets</label>
                <div className="flex flex-wrap gap-2">
                  {platformPresets.map((p) => (
                    <button
                      key={p.name}
                      onClick={() => usePreset(p)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs bg-white/5 hover:bg-accent/10 hover:text-accent border border-white/10 hover:border-accent/30 transition"
                    >
                      <SocialIcon name={p.icon} className="h-3.5 w-3.5" />
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase">Platform name</label>
              <Input
                value={form.platform_name}
                onChange={(e) => setForm({ ...form, platform_name: e.target.value })}
                placeholder="e.g. Instagram"
                className="bg-[#0a0a0f] border-white/10 text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase">URL</label>
              <Input
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://instagram.com/yourhandle"
                className="bg-[#0a0a0f] border-white/10 text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase">Lucide icon (optional override)</label>
              <div className="flex gap-2 items-center">
                <Input
                  value={form.icon_name}
                  onChange={(e) => setForm({ ...form, icon_name: e.target.value })}
                  placeholder="Auto-detected from name"
                  className="bg-[#0a0a0f] border-white/10 text-white"
                />
                <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                  <SocialIcon name={form.icon_name || form.platform_name} className="h-5 w-5 text-accent" />
                </div>
              </div>
              <p className="text-[11px] text-gray-600">
                Leave blank to auto-match from platform name. Browse names at lucide.dev/icons
              </p>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => { setShowAdd(false); setEditTarget(null); }} className="text-gray-400 hover:text-white">
              Cancel
            </Button>
            <Button
              onClick={editTarget ? saveEdit : saveAdd}
              className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2"
            >
              <Save className="h-4 w-4" /> {editTarget ? "Save Changes" : "Add Link"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="bg-[#1a1a24] border-white/10 text-white">
          <DialogHeader>
            <DialogTitle className="text-red-400">Delete Social Link</DialogTitle>
            <DialogDescription className="text-gray-400">
              Permanently remove <span className="text-white font-medium">{deleteTarget?.platform_name}</span>? Consider hiding it instead.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setDeleteTarget(null)} className="text-gray-400 hover:text-white">Cancel</Button>
            <Button onClick={confirmDelete} className="bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminSocial;
