import { useEffect, useState, useCallback } from "react";
import { Upload, Trash2, Loader2, Image as ImageIcon, Film } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Props {
  adventureId: string;
  slug?: string;
}

interface Item {
  id: string;
  image_url: string;
  video_url: string | null;
  media_type: string;
  caption: string | null;
}

const MediaGalleryManager = ({ adventureId, slug }: Props) => {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data, error } = await (supabase as any)
      .from("adventure_gallery")
      .select("id, image_url, video_url, media_type, caption")
      .eq("adventure_id", adventureId)
      .order("created_at", { ascending: false });
    if (error) toast.error("Failed to load gallery: " + error.message);
    else setItems((data || []) as Item[]);
    setLoading(false);
  }, [adventureId]);

  useEffect(() => { refresh(); }, [refresh]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${slug || adventureId}/gallery/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("adventure-images")
        .upload(path, file, { upsert: false });
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from("adventure-images").getPublicUrl(path);

      const { error: insErr } = await (supabase as any).from("adventure_gallery").insert({
        adventure_id: adventureId,
        image_url: urlData.publicUrl,
        media_type: "image",
        caption: caption || null,
      });
      if (insErr) throw insErr;

      toast.success("Media uploaded");
      setCaption("");
      e.target.value = "";
      refresh();
    } catch (err: any) {
      toast.error("Upload failed: " + (err?.message || "unknown"));
    } finally {
      setUploading(false);
    }
  };

  const addVideo = async () => {
    if (!videoUrl.trim()) {
      toast.error("Paste a YouTube/Vimeo URL");
      return;
    }
    setUploading(true);
    try {
      const ytMatch = videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
      const thumb = ytMatch
        ? `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`
        : "";
      const { error } = await (supabase as any).from("adventure_gallery").insert({
        adventure_id: adventureId,
        image_url: thumb,
        video_url: videoUrl,
        media_type: "video",
        caption: caption || null,
      });
      if (error) throw error;
      toast.success("Video added");
      setVideoUrl("");
      setCaption("");
      refresh();
    } catch (err: any) {
      toast.error("Failed: " + (err?.message || "unknown"));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this media item?")) return;
    const { error } = await (supabase as any).from("adventure_gallery").delete().eq("id", id);
    if (error) toast.error("Delete failed: " + error.message);
    else {
      toast.success("Deleted");
      setItems(prev => prev.filter(p => p.id !== id));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Trip Media Gallery</h3>
          <p className="text-xs text-gray-500">Upload photos or paste video URLs for this adventure</p>
        </div>
        <span className="text-xs text-gray-500">{items.length} items</span>
      </div>

      <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-4 space-y-3">
        <Input
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Optional caption (applied to next upload)"
          className="bg-[#111118] border-white/10 text-white placeholder:text-gray-600 rounded-lg"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="border-2 border-dashed border-white/10 rounded-xl p-5 text-center cursor-pointer hover:border-accent/30 transition-colors">
            {uploading ? (
              <Loader2 className="h-6 w-6 text-gray-400 mx-auto animate-spin" />
            ) : (
              <>
                <Upload className="h-6 w-6 text-gray-400 mx-auto mb-1.5" />
                <p className="text-xs text-gray-400">Upload image</p>
              </>
            )}
            <input type="file" accept="image/*" onChange={handleFile} className="hidden" disabled={uploading} />
          </label>
          <div className="flex flex-col gap-2">
            <Input
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="YouTube / Vimeo URL"
              className="bg-[#111118] border-white/10 text-white placeholder:text-gray-600 rounded-lg"
            />
            <Button
              type="button"
              onClick={addVideo}
              disabled={uploading}
              className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-lg gap-2"
            >
              <Film className="h-4 w-4" /> Add Video
            </Button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-5 w-5 text-gray-500 animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-10 text-gray-500 border border-dashed border-white/10 rounded-xl">
          <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No gallery items yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {items.map((it) => (
            <div key={it.id} className="group relative aspect-square rounded-lg overflow-hidden bg-[#0a0a0f] border border-white/10">
              <img
                src={it.image_url || "/placeholder.svg"}
                alt={it.caption || ""}
                className="w-full h-full object-cover"
              />
              {it.media_type === "video" && (
                <div className="absolute top-2 left-2 bg-black/70 text-white text-[10px] uppercase px-1.5 py-0.5 rounded">
                  Video
                </div>
              )}
              <button
                type="button"
                onClick={() => handleDelete(it.id)}
                className="absolute top-2 right-2 bg-red-500/80 hover:bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              {it.caption && (
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                  <p className="text-[11px] text-white truncate">{it.caption}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaGalleryManager;
