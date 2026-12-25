import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { StickyNote, Plus, Pin, Trash2, Tag, Lock, CheckCircle, Search } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { format } from "date-fns";

export interface AdminNote {
  id: string;
  title: string;
  content: string;
  tag: "Urgent" | "Follow-up" | "General" | "Guide Operations" | "Permits";
  is_pinned: boolean;
  author: string;
  created_at: string;
}

const STORAGE_KEY = "hs_admin_internal_notes";

const seedNotes: AdminNote[] = [
  {
    id: "note-1",
    title: "Everest Permit Season Autumn 2026",
    content: "Verify all insurance certificates for high-altitude guides before Everest Base Camp departure on Oct 10.",
    tag: "Urgent",
    is_pinned: true,
    author: "Operations Lead",
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: "note-2",
    title: "Kathmandu Hotel Partner Rate Renewal",
    content: "Follow up with Hotel Yak & Yeti for 2027 contract rates before end of September.",
    tag: "Follow-up",
    is_pinned: false,
    author: "Admin Team",
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];

const loadNotes = (): AdminNote[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return seedNotes;
};

const saveNotes = (items: AdminNote[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
};

const tagColors: Record<string, string> = {
  Urgent: "bg-red-500/15 text-red-400 border-red-500/30",
  "Follow-up": "bg-amber-500/15 text-amber-400 border-amber-500/30",
  General: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  "Guide Operations": "bg-purple-500/15 text-purple-400 border-purple-500/30",
  Permits: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
};

const AdminNotes = () => {
  const [notes, setNotes] = useState<AdminNote[]>([]);
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tag, setTag] = useState<AdminNote["tag"]>("Urgent");
  const [isPinned, setIsPinned] = useState(false);

  const fetchNotes = async () => {
    let remote: AdminNote[] = [];
    try {
      const { data } = await supabase.from("admin_notes" as any).select("*").order("created_at", { ascending: false });
      if (data && data.length > 0) remote = data as unknown as AdminNote[];
    } catch {}

    const local = loadNotes();
    const map = new Map<string, AdminNote>();
    local.forEach((n) => map.set(n.id, n));
    remote.forEach((n) => map.set(n.id, n));
    const merged = Array.from(map.values()).sort(
      (a, b) => (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    setNotes(merged);
    saveNotes(merged);
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const createNote = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error("Title and content are required");
      return;
    }
    const newNote: AdminNote = {
      id: `note-${Date.now()}`,
      title: title.trim(),
      content: content.trim(),
      tag,
      is_pinned: isPinned,
      author: "Admin",
      created_at: new Date().toISOString(),
    };

    const next = [newNote, ...notes];
    setNotes(next);
    saveNotes(next);

    try {
      await supabase.from("admin_notes" as any).insert({
        title: newNote.title,
        content: newNote.content,
        tag: newNote.tag,
        is_pinned: newNote.is_pinned,
        author: newNote.author,
      });
    } catch {}

    setTitle("");
    setContent("");
    setIsPinned(false);
    toast.success("Internal note added!");
  };

  const togglePin = async (id: string) => {
    const updated = notes.map((n) => (n.id === id ? { ...n, is_pinned: !n.is_pinned } : n));
    setNotes(updated);
    saveNotes(updated);
    try {
      const note = updated.find((n) => n.id === id);
      if (note) await supabase.from("admin_notes" as any).update({ is_pinned: note.is_pinned }).eq("id", id);
    } catch {}
    toast.success("Pin toggled");
  };

  const deleteNote = async (id: string) => {
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    saveNotes(updated);
    try {
      await supabase.from("admin_notes" as any).delete().eq("id", id);
    } catch {}
    toast.success("Note deleted");
  };

  const filtered = notes.filter((n) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q) || n.tag.toLowerCase().includes(q);
  });

  return (
    <AdminLayout
      title="Internal Admin Notes"
      icon={<StickyNote className="h-5 w-5 text-accent" />}
      actions={
        <div className="flex items-center gap-1.5 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-xl font-medium">
          <Lock className="h-3.5 w-3.5" /> Strictly Internal Scratchpad
        </div>
      }
    >
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Create Note Card */}
        <div className="bg-[#111118] border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Plus className="h-4 w-4 text-accent" /> Create Internal Note
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-3">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title (e.g., Everest High Altitude Permits)…"
                className="bg-[#0a0a0f] border-white/10 text-white"
              />
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Internal memo, reminders, or instructions for the administrative team…"
                rows={3}
                className="bg-[#0a0a0f] border-white/10 text-white text-sm"
              />
            </div>
            <div className="space-y-3 flex flex-col justify-between">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Priority / Tag</label>
                <select
                  value={tag}
                  onChange={(e) => setTag(e.target.value as AdminNote["tag"])}
                  className="w-full bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-3 py-2 text-xs"
                >
                  <option value="Urgent">Urgent</option>
                  <option value="Follow-up">Follow-up</option>
                  <option value="General">General</option>
                  <option value="Guide Operations">Guide Operations</option>
                  <option value="Permits">Permits</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPinned(!isPinned)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    isPinned ? "bg-amber-500/20 text-amber-400 border-amber-500/40" : "border-white/10 text-gray-400 hover:text-white"
                  }`}
                >
                  <Pin className="h-3.5 w-3.5" /> {isPinned ? "Pinned to Top" : "Pin Note"}
                </button>
                <Button onClick={createNote} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
                  Save Note
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative max-w-sm w-full">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes…"
              className="pl-9 bg-[#111118] border-white/10 text-white rounded-xl"
            />
          </div>
          <p className="text-xs text-gray-500">{filtered.length} Notes Stored</p>
        </div>

        {/* Note Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`bg-[#111118] border rounded-2xl p-5 flex flex-col justify-between space-y-4 transition-all ${
                n.is_pinned ? "border-amber-500/40 bg-amber-500/[0.02]" : "border-white/10"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge className={`text-[10px] border ${tagColors[n.tag] || tagColors.General}`}>
                    {n.tag}
                  </Badge>
                  <button
                    onClick={() => togglePin(n.id)}
                    className={`h-7 w-7 rounded-lg flex items-center justify-center transition-colors ${
                      n.is_pinned ? "text-amber-400 bg-amber-500/20" : "text-gray-500 hover:text-white hover:bg-white/5"
                    }`}
                    title={n.is_pinned ? "Unpin note" : "Pin note"}
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div>
                  <h3 className="font-bold text-white text-base">{n.title}</h3>
                  <p className="text-xs text-gray-300 mt-1 whitespace-pre-wrap leading-relaxed">{n.content}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-500">
                <span>By {n.author} · {format(new Date(n.created_at || Date.now()), "MMM d, yyyy")}</span>
                <button
                  onClick={() => deleteNote(n.id)}
                  className="text-gray-500 hover:text-red-400 p-1 rounded transition-colors"
                  title="Delete note"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminNotes;
