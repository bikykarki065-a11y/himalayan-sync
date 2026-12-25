import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext, arrayMove, useSortable, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical, Loader2, Pencil, Plus, Save, Trash2, Upload, X, ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import type { ImpactEvent } from "@/hooks/useImpactEvents";

const BUCKET = "impact-events";
const table = () => (supabase.from as any)("impact_events");

const slugify = (s: string) =>
  s.toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

type Draft = {
  id?: string;
  title: string;
  slug: string;
  event_month: string;
  summary: string;
  content: string;
  featured_image: string;
  gallery_images: string[];
  display_order: number;
  status: "draft" | "published";
};

const emptyDraft: Draft = {
  title: "",
  slug: "",
  event_month: "",
  summary: "",
  content: "",
  featured_image: "",
  gallery_images: [],
  display_order: 0,
  status: "draft",
};

const normalise = (row: any): ImpactEvent => ({
  ...row,
  gallery_images: Array.isArray(row?.gallery_images) ? row.gallery_images : [],
});

const SortableRow = ({
  event, onEdit, onDelete,
}: { event: ImpactEvent; onEdit: () => void; onDelete: () => void }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: event.id });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };
  return (
    <div
      ref={setNodeRef}
      style={style}
      className="grid grid-cols-[auto_80px_120px_1fr_auto] items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
    >
      <button {...attributes} {...listeners} className="text-gray-500 hover:text-white cursor-grab active:cursor-grabbing" aria-label="Drag">
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="w-16 h-12 rounded overflow-hidden bg-white/10 flex items-center justify-center">
        {event.featured_image ? (
          <img src={event.featured_image} alt="" className="w-full h-full object-cover" />
        ) : (
          <ImageIcon className="h-4 w-4 text-gray-500" />
        )}
      </div>
      <div>
        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
          event.status === "published"
            ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
            : "bg-amber-500/10 text-amber-300 border-amber-500/20"
        }`}>
          {event.status}
        </span>
        <p className="text-[11px] text-gray-400 mt-1">{event.event_month}</p>
      </div>
      <div className="min-w-0">
        <p className="font-semibold truncate">{event.title}</p>
        <p className="text-xs text-gray-500 truncate">/our-impact/{event.slug}</p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={onEdit} className="gap-1.5"><Pencil className="h-3.5 w-3.5" /> Edit</Button>
        <Button size="sm" variant="outline" onClick={onDelete} className="gap-1.5 text-red-400 hover:text-red-300"><Trash2 className="h-3.5 w-3.5" /> Delete</Button>
      </div>
    </div>
  );
};

const seedImpactEvents: ImpactEvent[] = [
  {
    id: "impact-seed-1",
    title: "School Supplies Drive in Thame Village",
    slug: "school-supplies-thame-village",
    event_month: "October 2026",
    summary: "Distributing warm clothing, books, and solar lamps to 120 students in Thame primary school.",
    content: "Our annual community drive provided educational materials, backpacks, and warm winter gear for high-altitude students in Thame village.",
    featured_image: "/himalayan-sync photo/Ama Dablam Expedition 2.jpg",
    gallery_images: [],
    display_order: 1,
    status: "published",
    created_at: new Date().toISOString(),
  },
  {
    id: "impact-seed-2",
    title: "Porter Welfare & Insurance Workshop",
    slug: "porter-welfare-insurance-workshop",
    event_month: "September 2026",
    summary: "Conducting high-altitude safety training and providing 100% health & medical insurance for all expedition porters.",
    content: "Himalayan Sync hosted a comprehensive medical and gear safety workshop in Lukla for our mountain support crew.",
    featured_image: "/himalayan-sync photo/Annapurna Circuit Trek 2.jpg",
    gallery_images: [],
    display_order: 2,
    status: "published",
    created_at: new Date().toISOString(),
  },
  {
    id: "impact-seed-3",
    title: "Everest Trail Clean-Up Expedition",
    slug: "everest-trail-clean-up-expedition",
    event_month: "August 2026",
    summary: "Removing over 800kg of non-biodegradable waste from Namche Bazaar up to Everest Base Camp.",
    content: "Together with local eco-clubs and climbing sirdars, our crew spent 10 days clearing plastic and metal waste from high camps.",
    featured_image: "/himalayan-sync photo/Annapurna Circuit Trek 3.jpg",
    gallery_images: [],
    display_order: 3,
    status: "published",
    created_at: new Date().toISOString(),
  },
];

const ManageImpactEvents = () => {
  const [events, setEvents] = useState<ImpactEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingFeatured, setUploadingFeatured] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const featuredRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await table().select("*").order("display_order", { ascending: true });
      if (error) toast.error(error.message);
      if (data && data.length > 0) {
        setEvents(data.map(normalise));
      } else {
        setEvents(seedImpactEvents);
      }
    } catch {
      setEvents(seedImpactEvents);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => { setDraft(emptyDraft); setShowForm(false); };

  const startNew = () => {
    setDraft({
      ...emptyDraft,
      display_order: (events[events.length - 1]?.display_order ?? 0) + 1,
    });
    setShowForm(true);
  };

  const startEdit = (e: ImpactEvent) => {
    setDraft({
      id: e.id,
      title: e.title,
      slug: e.slug,
      event_month: e.event_month,
      summary: e.summary ?? "",
      content: e.content ?? "",
      featured_image: e.featured_image ?? "",
      gallery_images: e.gallery_images ?? [],
      display_order: e.display_order,
      status: e.status,
    });
    setShowForm(true);
  };

  const uploadOne = async (file: File): Promise<string> => {
    const ext = file.name.split(".").pop() || "jpg";
    const path = `events/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { cacheControl: "3600", upsert: false });
    if (error) throw error;
    return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  };

  const uploadFeatured = async (file: File) => {
    setUploadingFeatured(true);
    try {
      const url = await uploadOne(file);
      setDraft((d) => ({ ...d, featured_image: url }));
      toast.success("Featured image uploaded");
    } catch (e: any) { toast.error(e.message ?? "Upload failed"); }
    finally { setUploadingFeatured(false); }
  };

  const uploadGallery = async (files: FileList) => {
    setUploadingGallery(true);
    try {
      const urls = await Promise.all(Array.from(files).map(uploadOne));
      setDraft((d) => ({ ...d, gallery_images: [...d.gallery_images, ...urls] }));
      toast.success(`${urls.length} image(s) uploaded`);
    } catch (e: any) { toast.error(e.message ?? "Upload failed"); }
    finally { setUploadingGallery(false); }
  };

  const removeGalleryImage = (idx: number) =>
    setDraft((d) => ({ ...d, gallery_images: d.gallery_images.filter((_, i) => i !== idx) }));

  const save = async () => {
    if (!draft.title.trim() || !draft.event_month.trim()) {
      toast.error("Title and event month are required"); return;
    }
    const slug = draft.slug.trim() || slugify(draft.title);
    setSaving(true);
    const payload = {
      title: draft.title.trim(),
      slug,
      event_month: draft.event_month.trim(),
      summary: draft.summary.trim() || null,
      content: draft.content.trim() || null,
      featured_image: draft.featured_image.trim() || null,
      gallery_images: draft.gallery_images,
      display_order: draft.display_order,
      status: draft.status,
    };
    const q = draft.id ? table().update(payload).eq("id", draft.id) : table().insert(payload);
    const { error } = await q;
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(draft.id ? "Event updated" : "Event created");
    resetForm();
    load();
  };

  const remove = async (e: ImpactEvent) => {
    if (!confirm(`Delete "${e.title}"?`)) return;
    const { error } = await table().delete().eq("id", e.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Event deleted");
    load();
  };

  const onDragEnd = async (evt: DragEndEvent) => {
    const { active, over } = evt;
    if (!over || active.id === over.id) return;
    const oldIndex = events.findIndex((e) => e.id === active.id);
    const newIndex = events.findIndex((e) => e.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const reordered = arrayMove(events, oldIndex, newIndex).map((e, i) => ({ ...e, display_order: i + 1 }));
    setEvents(reordered);
    const updates = reordered.map((e) => table().update({ display_order: e.display_order }).eq("id", e.id));
    const results = await Promise.all(updates);
    const failed = results.find((r: any) => r.error);
    if (failed) { toast.error("Failed to save order"); load(); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Monthly Impact & Events</h2>
          <p className="text-xs text-gray-400">Publish CSR updates. Drag rows to reorder how they appear on /our-impact.</p>
        </div>
        <Button onClick={startNew} className="gap-1.5"><Plus className="h-4 w-4" /> New Event</Button>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{draft.id ? "Edit Event" : "New Event"}</h3>
            <button onClick={resetForm} className="text-gray-400 hover:text-white"><X className="h-4 w-4" /></button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input className="bg-[#111118] text-white border-white/15 placeholder:text-gray-400" value={draft.title} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value, slug: d.slug || slugify(e.target.value) }))} />
              <Label>Slug</Label>
              <Input className="bg-[#111118] text-white border-white/15 placeholder:text-gray-400" value={draft.slug} onChange={(e) => setDraft((d) => ({ ...d, slug: slugify(e.target.value) }))} placeholder="auto from title" />
              <Label>Event Month</Label>
              <Input className="bg-[#111118] text-white border-white/15 placeholder:text-gray-400" placeholder="October 2026" value={draft.event_month} onChange={(e) => setDraft((d) => ({ ...d, event_month: e.target.value }))} />
              <Label>Display Order</Label>
              <Input className="bg-[#111118] text-white border-white/15 placeholder:text-gray-400" type="number" value={draft.display_order} onChange={(e) => setDraft((d) => ({ ...d, display_order: Number(e.target.value) || 0 }))} />
              <div className="flex items-center gap-3 pt-2">
                <Switch checked={draft.status === "published"} onCheckedChange={(v) => setDraft((d) => ({ ...d, status: v ? "published" : "draft" }))} />
                <span className="text-sm">{draft.status === "published" ? "Published" : "Draft"}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Featured Image</Label>
              <div className="flex items-center gap-3">
                <div className="w-24 h-16 rounded-lg overflow-hidden bg-white/10 border border-white/10 flex items-center justify-center">
                  {draft.featured_image
                    ? <img src={draft.featured_image} alt="" className="w-full h-full object-cover" />
                    : <span className="text-[10px] text-gray-500">None</span>}
                </div>
                <Button type="button" size="sm" variant="outline" onClick={() => featuredRef.current?.click()} disabled={uploadingFeatured} className="gap-1.5">
                  {uploadingFeatured ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Upload
                </Button>
                <input ref={featuredRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => e.target.files?.[0] && uploadFeatured(e.target.files[0])} />
              </div>
              <Input className="bg-[#111118] text-white border-white/15 placeholder:text-gray-400" placeholder="…or paste image URL" value={draft.featured_image}
                onChange={(e) => setDraft((d) => ({ ...d, featured_image: e.target.value }))} />

              <Label>Summary</Label>
              <Textarea className="bg-[#111118] text-white border-white/15 placeholder:text-gray-400" rows={3} value={draft.summary} onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))} placeholder="Short excerpt shown on the grid card" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Content (markdown supported)</Label>
            <Textarea className="bg-[#111118] text-white border-white/15 placeholder:text-gray-400" rows={8} value={draft.content} onChange={(e) => setDraft((d) => ({ ...d, content: e.target.value }))} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Gallery ({draft.gallery_images.length})</Label>
              <Button type="button" size="sm" variant="outline" onClick={() => galleryRef.current?.click()} disabled={uploadingGallery} className="gap-1.5">
                {uploadingGallery ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Add Images
              </Button>
              <input ref={galleryRef} type="file" accept="image/*" multiple className="hidden"
                onChange={(e) => e.target.files && uploadGallery(e.target.files)} />
            </div>
            {draft.gallery_images.length > 0 && (
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                {draft.gallery_images.map((url, i) => (
                  <div key={url + i} className="relative group aspect-square rounded-lg overflow-hidden bg-white/10">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => removeGalleryImage(i)}
                      className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/70 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
            <Button onClick={save} disabled={saving} className="gap-1.5">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {draft.id ? "Save Changes" : "Create Event"}
            </Button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-gray-400"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</div>
      ) : events.length === 0 ? (
        <div className="text-center py-12 text-gray-500 border border-dashed border-white/10 rounded-xl">
          No events yet. Click "New Event" to publish your first CSR update.
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={events.map((e) => e.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {events.map((e) => (
                <SortableRow key={e.id} event={e} onEdit={() => startEdit(e)} onDelete={() => remove(e)} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
};

export default ManageImpactEvents;
