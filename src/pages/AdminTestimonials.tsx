import { useEffect, useState } from "react";
import { MessageSquare, Star, Trash2, Edit, Plus, BadgeCheck, Eye, EyeOff, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface Testimonial {
  id: string;
  name: string;
  email: string;
  content: string;
  rating: number;
  image_url: string | null;
  is_verified: boolean;
  trek_id: string | null;
  sort_order: number;
  created_at: string;
}

interface Adventure {
  id: string;
  title: string;
}

const empty = (): Partial<Testimonial> => ({
  name: "", email: "", content: "", rating: 5, image_url: "",
  is_verified: true, trek_id: null, sort_order: 0,
});

const AdminTestimonials = () => {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [adventures, setAdventures] = useState<Adventure[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Testimonial> | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    const [{ data: t }, { data: a }] = await Promise.all([
      supabase.from("testimonials").select("*").order("sort_order").order("created_at", { ascending: false }),
      supabase.from("adventures").select("id,title").eq("is_archived", false).order("title"),
    ]);
    setItems((t || []) as Testimonial[]);
    setAdventures((a || []) as Adventure[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
    const ch = supabase
      .channel("admin-testimonials")
      .on("postgres_changes", { event: "*", schema: "public", table: "testimonials" }, fetchAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const save = async () => {
    if (!editing) return;
    if (!editing.name?.trim() || !editing.content?.trim()) {
      toast.error("Name and content are required");
      return;
    }
    const payload = {
      name: editing.name.trim(),
      email: (editing.email || "").trim().toLowerCase(),
      content: editing.content.trim(),
      rating: Math.min(5, Math.max(1, Number(editing.rating) || 5)),
      image_url: editing.image_url?.trim() || null,
      is_verified: editing.is_verified ?? true,
      trek_id: editing.trek_id || null,
      sort_order: Number(editing.sort_order) || 0,
    };

    if (editing.id) {
      const { error } = await supabase.from("testimonials").update(payload).eq("id", editing.id);
      if (error) return toast.error(error.message);
      toast.success("Review updated");
    } else {
      const { error } = await supabase.from("testimonials").insert(payload);
      if (error) return toast.error(error.message);
      toast.success("Review added");
    }
    setEditing(null);
  };

  const toggleVerified = async (t: Testimonial) => {
    const { error } = await supabase.from("testimonials").update({ is_verified: !t.is_verified }).eq("id", t.id);
    if (error) toast.error(error.message);
    else toast.success(t.is_verified ? "Hidden from public" : "Now visible publicly");
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this review? This cannot be undone.")) return;
    const { error } = await supabase.from("testimonials").delete().eq("id", id);
    if (error) toast.error(error.message);
    else toast.success("Review deleted");
  };

  return (
    <AdminLayout
      title="Testimonials"
      icon={<MessageSquare className="h-5 w-5 text-accent" />}
      actions={
        <Button onClick={() => setEditing(empty())} className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2 rounded-full">
          <Plus className="h-4 w-4" /> Add Review
        </Button>
      }
    >
      <div className="p-4 lg:p-6">
        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 rounded-2xl border border-white/10 bg-white/5">
            <MessageSquare className="h-10 w-10 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No reviews yet. Add the first one.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {items.map((t) => {
              const trek = adventures.find((a) => a.id === t.trek_id);
              return (
                <div key={t.id} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {t.image_url ? (
                        <img src={t.image_url} alt={t.name} loading="lazy" className="w-10 h-10 rounded-full object-cover border border-white/20" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-accent/15 border border-accent/25 flex items-center justify-center text-accent text-sm font-semibold">
                          {t.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold text-white truncate">{t.name}</p>
                          {t.is_verified && <BadgeCheck className="h-4 w-4 text-accent shrink-0" />}
                        </div>
                        {t.email && <p className="text-xs text-gray-500 truncate">{t.email}</p>}
                      </div>
                    </div>
                    <div className="flex gap-0.5 shrink-0">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i < t.rating ? "text-accent fill-accent" : "text-white/15"}`} />
                      ))}
                    </div>
                  </div>

                  <p className="text-sm text-gray-300 italic leading-relaxed mb-3 line-clamp-4">"{t.content}"</p>

                  {trek && (
                    <p className="text-[10px] uppercase tracking-wider text-accent/80 mb-3">→ {trek.title}</p>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                    <button
                      onClick={() => toggleVerified(t)}
                      className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-accent"
                    >
                      {t.is_verified ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      {t.is_verified ? "Public" : "Hidden"}
                    </button>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setEditing(t)} className="h-8 text-gray-400 hover:text-accent hover:bg-white/5">
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => remove(t.id)} className="h-8 text-gray-400 hover:text-red-400 hover:bg-red-500/10">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#111118] border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Edit Review" : "Add Review"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-4 py-2">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Name *">
                  <Input value={editing.name || ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="bg-white/5 border-white/15 text-white" />
                </Field>
                <Field label="Email">
                  <Input type="email" value={editing.email || ""} onChange={(e) => setEditing({ ...editing, email: e.target.value })} className="bg-white/5 border-white/15 text-white" />
                </Field>
              </div>
              <Field label="Review *">
                <Textarea value={editing.content || ""} onChange={(e) => setEditing({ ...editing, content: e.target.value })} className="bg-white/5 border-white/15 text-white min-h-[120px]" maxLength={800} />
              </Field>
              <div className="grid sm:grid-cols-3 gap-4">
                <Field label="Rating">
                  <Select value={String(editing.rating || 5)} onValueChange={(v) => setEditing({ ...editing, rating: Number(v) })}>
                    <SelectTrigger className="bg-white/5 border-white/15 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent>{[1, 2, 3, 4, 5].map((n) => <SelectItem key={n} value={String(n)}>{n} ★</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label="Sort order">
                  <Input type="number" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} className="bg-white/5 border-white/15 text-white" />
                </Field>
                <Field label="Linked trek">
                  <Select value={editing.trek_id || "none"} onValueChange={(v) => setEditing({ ...editing, trek_id: v === "none" ? null : v })}>
                    <SelectTrigger className="bg-white/5 border-white/15 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">— None —</SelectItem>
                      {adventures.map((a) => <SelectItem key={a.id} value={a.id}>{a.title}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field label="Profile image URL">
                <Input value={editing.image_url || ""} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} placeholder="https://..." className="bg-white/5 border-white/15 text-white" />
              </Field>
              <div className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 p-4">
                <div>
                  <p className="font-semibold text-white text-sm">Visible on public site</p>
                  <p className="text-xs text-gray-500">Toggle off to hide without deleting.</p>
                </div>
                <Switch checked={editing.is_verified ?? true} onCheckedChange={(v) => setEditing({ ...editing, is_verified: v })} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(null)} className="text-gray-400">Cancel</Button>
            <Button onClick={save} className="bg-accent text-accent-foreground hover:bg-accent/90">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1.5">{label}</label>
    {children}
  </div>
);

export default AdminTestimonials;
