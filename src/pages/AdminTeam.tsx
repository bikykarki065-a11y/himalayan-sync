import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Users, Plus, Edit3, Eye, EyeOff, Trash2, Mountain, RefreshCw } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  category: "Executive Leadership" | "Alpine Guides";
  image: string;
  bio: string;
  experience?: string;
  highlights: string[];
  is_visible: boolean;
}

const STORAGE_KEY = "hs_admin_team_members";

const seedMembers: TeamMember[] = [
  {
    id: "team-1",
    name: "Kiran Karki",
    role: "Founder & Chief Executive Officer",
    category: "Executive Leadership",
    image: "/himalayan-sync-photo/founder.jpg",
    bio: "Pioneer in sustainable Himalayan mountaineering with over 15 years leading high-altitude expeditions.",
    experience: "15+ Years",
    highlights: ["IFMGA Certified", "Everest 5x Summitter", "Sustainable Tourism Advocate"],
    is_visible: true,
  },
  {
    id: "team-2",
    name: "Pasang Nuru Sherpa",
    role: "Lead Alpine Expedition Guide",
    category: "Alpine Guides",
    image: "/himalayan-sync-photo/guide-pasang.jpg",
    bio: "Senior IFMGA high-altitude mountain guide with 14 Peak climbing certifications across Nepal & Tibet.",
    experience: "18 Years",
    highlights: ["8,000m Peak Specialist", "Wilderness First Responder", "K2 & Everest Veteran"],
    is_visible: true,
  },
];

const loadMembers = (): TeamMember[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return seedMembers;
};

const saveMembers = (items: TeamMember[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent("hs_team_updated"));
  } catch {}
};

const emptyMember = (): TeamMember => ({
  id: "",
  name: "",
  role: "",
  category: "Alpine Guides",
  image: "",
  bio: "",
  experience: "",
  highlights: [],
  is_visible: true,
});

const AdminTeam = () => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<TeamMember>(emptyMember());
  const [highlightsInput, setHighlightsInput] = useState("");

  const fetchMembers = async () => {
    let remote: TeamMember[] = [];
    try {
      const { data } = await supabase.from("team_members" as any).select("*").order("created_at", { ascending: false });
      if (data && data.length > 0) remote = data as unknown as TeamMember[];
    } catch {}

    const local = loadMembers();
    const map = new Map<string, TeamMember>();
    local.forEach((m) => map.set(m.id, m));
    remote.forEach((m) => map.set(m.id, m));
    const merged = Array.from(map.values());
    setMembers(merged);
    saveMembers(merged);
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const openCreate = () => {
    setDraft({ ...emptyMember(), id: `team-${Date.now()}` });
    setHighlightsInput("");
    setOpen(true);
  };

  const openEdit = (m: TeamMember) => {
    setDraft({ ...m });
    setHighlightsInput((m.highlights || []).join(", "));
    setOpen(true);
  };

  const toggleVisibility = async (id: string) => {
    const updated = members.map((m) => (m.id === id ? { ...m, is_visible: !m.is_visible } : m));
    setMembers(updated);
    saveMembers(updated);
    try {
      const target = updated.find((m) => m.id === id);
      if (target) await supabase.from("team_members" as any).update({ is_visible: target.is_visible }).eq("id", id);
    } catch {}
    toast.success("Visibility toggled");
  };

  const deleteMember = async (id: string) => {
    if (!confirm("Are you sure you want to remove this team profile?")) return;
    const updated = members.filter((m) => m.id !== id);
    setMembers(updated);
    saveMembers(updated);
    try {
      await supabase.from("team_members" as any).delete().eq("id", id);
    } catch {}
    toast.success("Team member removed");
  };

  const saveDraft = async () => {
    if (!draft.name.trim() || !draft.role.trim()) {
      toast.error("Name and Role are required");
      return;
    }
    const finalHighlights = highlightsInput.split(",").map((s) => s.trim()).filter(Boolean);
    const final: TeamMember = { ...draft, highlights: finalHighlights };

    const exists = members.some((m) => m.id === final.id);
    const next = exists ? members.map((m) => (m.id === final.id ? final : m)) : [final, ...members];
    setMembers(next);
    saveMembers(next);

    try {
      await supabase.from("team_members" as any).upsert({
        id: final.id,
        name: final.name,
        role: final.role,
        category: final.category,
        image: final.image,
        bio: final.bio,
        experience: final.experience,
        highlights: final.highlights,
        is_visible: final.is_visible,
      });
    } catch {}

    setOpen(false);
    toast.success(exists ? "Profile updated" : "Team member added");
  };

  const filtered = members.filter((m) => {
    if (categoryFilter === "All") return true;
    return m.category === categoryFilter;
  });

  return (
    <AdminLayout
      title="Alpine Guides & Executive Team"
      icon={<Users className="h-5 w-5 text-accent" />}
      actions={
        <Button onClick={openCreate} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl gap-2">
          <Plus className="h-4 w-4" /> Add Team Member
        </Button>
      }
    >
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Category Tabs */}
        <div className="flex gap-2 bg-[#111118] border border-white/5 p-1.5 rounded-2xl w-fit">
          {["All", "Executive Leadership", "Alpine Guides"].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                categoryFilter === cat ? "bg-accent text-accent-foreground shadow" : "text-gray-400 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Member Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m) => (
            <div key={m.id} className={`bg-[#111118] border rounded-2xl p-5 flex flex-col justify-between space-y-4 ${m.is_visible ? "border-white/10" : "border-white/5 opacity-60"}`}>
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  {m.image ? (
                    <img src={m.image} alt={m.name} className="w-14 h-14 rounded-2xl object-cover border border-white/10" />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                      <Mountain className="h-6 w-6 text-gray-500" />
                    </div>
                  )}
                  <div>
                    <Badge className="text-[10px] bg-accent/10 text-accent border-accent/20 mb-1">
                      {m.category}
                    </Badge>
                    <h3 className="font-bold text-white text-base leading-tight">{m.name}</h3>
                    <p className="text-xs text-gray-400">{m.role}</p>
                  </div>
                </div>

                <p className="text-xs text-gray-300 line-clamp-3">{m.bio}</p>

                {m.highlights && m.highlights.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {m.highlights.map((h, i) => (
                      <span key={i} className="text-[10px] bg-white/5 text-gray-400 px-2 py-0.5 rounded-md border border-white/5">
                        {h}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <Button size="sm" variant="ghost" onClick={() => toggleVisibility(m.id)} className="h-7 text-xs text-gray-400 hover:text-white gap-1">
                  {m.is_visible ? <Eye className="h-3.5 w-3.5 text-emerald-400" /> : <EyeOff className="h-3.5 w-3.5 text-gray-500" />}
                  {m.is_visible ? "Visible" : "Hidden"}
                </Button>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEdit(m)} className="h-7 text-xs border-white/10 bg-transparent text-gray-300">
                    <Edit3 className="h-3 w-3 mr-1" /> Edit
                  </Button>
                  <Button size="sm" onClick={() => deleteMember(m.id)} className="h-7 px-2 bg-red-500/15 text-red-400 hover:bg-red-500/25 border border-red-500/20">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-[#111118] border-white/10 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle>{draft.id ? "Edit Team Member" : "Add Team Member"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <label className="text-xs text-gray-400">Category</label>
              <select
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value as any })}
                className="w-full bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-3 py-2 text-xs mt-1"
              >
                <option value="Alpine Guides">Alpine Guides</option>
                <option value="Executive Leadership">Executive Leadership</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400">Full Name</label>
              <Input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="bg-[#0a0a0f] border-white/10 mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">Role / Title</label>
              <Input
                value={draft.role}
                onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                className="bg-[#0a0a0f] border-white/10 mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">Photo URL</label>
              <Input
                value={draft.image}
                onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                placeholder="/himalayan-sync-photo/guide.jpg or image URL"
                className="bg-[#0a0a0f] border-white/10 mt-1 text-xs"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">Bio</label>
              <Textarea
                value={draft.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                rows={3}
                className="bg-[#0a0a0f] border-white/10 mt-1 text-xs"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">Highlights (comma separated)</label>
              <Input
                value={highlightsInput}
                onChange={(e) => setHighlightsInput(e.target.value)}
                placeholder="IFMGA Certified, Everest Veteran, First Aid Specialist"
                className="bg-[#0a0a0f] border-white/10 mt-1 text-xs"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)} className="text-gray-400">Cancel</Button>
            <Button onClick={saveDraft} className="bg-accent text-accent-foreground hover:bg-accent/90">Save Profile</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminTeam;
