import { useState } from "react";
import { Plus, Trash2, Save, Video, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useVideoReviews, VideoReviewRow } from "@/hooks/useVideoReviews";
import { FileDropzone } from "@/components/admin/FileDropzone";

type Draft = Omit<VideoReviewRow, "id"> & { id?: string };

const emptyDraft = (order = 0): Draft => ({
  title: "", client_name: "", destination: "", description: "", video_url: "",
  thumbnail_url: "", rating: 5,
  allow_fullscreen: true, is_visible: true, sort_order: order,
});

const ManageVideoReviews = () => {
  const { videos, refetch } = useVideoReviews(false);
  const [newRow, setNewRow] = useState<Draft | null>(null);

  const save = async (d: Draft) => {
    if (!d.title || !d.video_url) return toast.error("Title and video URL required");
    const payload = {
      title: d.title,
      client_name: d.client_name || null,
      destination: d.destination || null,
      description: d.description || null,
      video_url: d.video_url,
      thumbnail_url: d.thumbnail_url || null,
      rating: d.rating ?? null,
      allow_fullscreen: d.allow_fullscreen,
      is_visible: d.is_visible,
      sort_order: d.sort_order || 0,
    };
    const res = d.id
      ? await (supabase.from as any)("video_reviews").update(payload).eq("id", d.id)
      : await (supabase.from as any)("video_reviews").insert(payload);
    if (res.error) return toast.error(res.error.message);
    toast.success(d.id ? "Updated" : "Added");
    setNewRow(null);
    refetch();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this video review?")) return;
    const { error } = await (supabase.from as any)("video_reviews").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    refetch();
  };

  const Row = ({ row }: { row: Draft }) => {
    const [d, setD] = useState(row);
    return (
      <div className="p-4 rounded-xl bg-[#0a0a0f] border border-white/10 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Title</Label>
            <Input value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Client Name</Label>
            <Input value={d.client_name || ""} onChange={(e) => setD({ ...d, client_name: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Trek / Destination</Label>
            <Input value={d.destination || ""} onChange={(e) => setD({ ...d, destination: e.target.value })} placeholder="Everest Base Camp" className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_120px] gap-3">
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Video URL (YouTube, Vimeo, or direct .mp4)</Label>
            <Input value={d.video_url} onChange={(e) => setD({ ...d, video_url: e.target.value })} placeholder="https://youtube.com/watch?v=..." className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Rating (1–5)</Label>
            <Input type="number" min={1} max={5} step={0.5} value={d.rating ?? ""} onChange={(e) => setD({ ...d, rating: e.target.value === "" ? null : Number(e.target.value) })} className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Thumbnail Image</Label>
            <FileDropzone value={d.thumbnail_url || null} onChange={(u) => setD({ ...d, thumbnail_url: u || "" })} label="Drag & drop or click" />
            <Input value={d.thumbnail_url || ""} onChange={(e) => setD({ ...d, thumbnail_url: e.target.value })} placeholder="…or paste image URL" className="bg-[#0a0a0f] border-white/10 text-white text-xs" />
          </div>
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Description</Label>
            <Textarea rows={6} value={d.description || ""} onChange={(e) => setD({ ...d, description: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
        </div>
        <div className="flex flex-wrap gap-4 items-center">
          <label className="inline-flex items-center gap-2 text-xs text-gray-300">
            <Switch checked={d.allow_fullscreen} onCheckedChange={(v) => setD({ ...d, allow_fullscreen: v })} />
            Full-screen enabled
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-gray-300">
            <Switch checked={d.is_visible} onCheckedChange={(v) => setD({ ...d, is_visible: v })} />
            Visible on site
          </label>
          <span className="inline-flex items-center gap-1 text-xs text-amber-400">
            <Star className="h-3.5 w-3.5" fill="currentColor" /> {d.rating ?? "—"}
          </span>
          <div className="ml-auto flex gap-2">
            <Button size="sm" onClick={() => save(d)} className="bg-accent text-accent-foreground hover:bg-accent/90"><Save className="h-4 w-4 mr-1" /> Save</Button>
            {d.id && <Button size="sm" onClick={() => remove(d.id!)} className="bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/20"><Trash2 className="h-4 w-4" /></Button>}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Video className="h-5 w-5 text-accent" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">Video Reviews</h2>
            <p className="text-xs text-gray-500">Shown on the homepage grid and /company/video-reviews.</p>
          </div>
        </div>
        <Button size="sm" onClick={() => setNewRow(emptyDraft((videos.at(-1)?.sort_order ?? 0) + 10))} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
          <Plus className="h-4 w-4 mr-1" /> Add Video
        </Button>
      </div>
      <div className="space-y-3">
        {videos.length === 0 && !newRow && <p className="text-sm text-gray-500">No video reviews yet.</p>}
        {videos.map((v) => <Row key={v.id} row={v} />)}
        {newRow && <Row row={newRow} />}
      </div>
    </div>
  );
};

export default ManageVideoReviews;
