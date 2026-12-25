import { useState, useEffect, useRef, DragEvent } from "react";
import { Loader2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { type BlogPost } from "@/data/blogPosts";

interface BlogModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  draft: BlogPost;
  setDraft: React.Dispatch<React.SetStateAction<BlogPost>>;
  editingSlug: string | null;
  onSave: () => void;
}

const STORAGE_BUCKETS = ["blog-images", "adventure-images"];

export const BlogModal = ({
  open,
  onOpenChange,
  draft,
  setDraft,
  editingSlug,
  onSave,
}: BlogModalProps) => {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadCoverFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `blog-covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      
      let uploadSuccess = false;
      let publicUrl = "";

      for (const bucket of STORAGE_BUCKETS) {
        const { error: upErr } = await supabase.storage
          .from(bucket)
          .upload(path, file, { cacheControl: "3600", upsert: false });

        if (!upErr) {
          const { data } = supabase.storage.from(bucket).getPublicUrl(path);
          publicUrl = data.publicUrl;
          uploadSuccess = true;
          break;
        }
      }

      if (uploadSuccess && publicUrl) {
        setDraft((d) => ({ ...d, cover: publicUrl }));
        toast.success("Cover photo uploaded successfully!");
      } else {
        toast.error(
          "Storage upload failed due to RLS policy. You can paste a manual image URL below (e.g. /himalayan-sync-photo/...) to bypass storage."
        );
      }
    } catch (err: any) {
      toast.error(err?.message || "Upload failed. Please use a manual image URL.");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadCoverFile(file);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#111118] border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingSlug ? "Edit Article" : "New Article"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <Label>Title</Label>
            <Input
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className="bg-[#0a0a0f] border-white/10 mt-1"
              placeholder="Article title…"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Category</Label>
              <Input
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                className="bg-[#0a0a0f] border-white/10 mt-1"
                placeholder="Trekking Guide"
              />
            </div>
            <div>
              <Label>Reading time</Label>
              <Input
                value={draft.readTime}
                onChange={(e) => setDraft({ ...draft, readTime: e.target.value })}
                className="bg-[#0a0a0f] border-white/10 mt-1"
                placeholder="5 min read"
              />
            </div>
          </div>
          <div>
            <Label>Cover image</Label>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`mt-1 cursor-pointer rounded-2xl border-2 border-dashed transition-all p-6 flex flex-col items-center justify-center text-center ${
                dragOver
                  ? "border-accent bg-accent/10"
                  : "border-white/15 bg-[#0a0a0f] hover:border-accent/50 hover:bg-white/5"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadCoverFile(f);
                  e.target.value = "";
                }}
              />
              {uploading ? (
                <div className="flex flex-col items-center gap-2 py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-accent" />
                  <p className="text-sm text-gray-400">Uploading cover image…</p>
                </div>
              ) : draft.cover ? (
                <div className="flex flex-col items-center gap-3 w-full">
                  <img src={draft.cover} alt="Cover preview" className="max-h-40 rounded-lg object-cover" />
                  <p className="text-xs text-gray-500 truncate max-w-full">{draft.cover}</p>
                  <p className="text-xs text-accent">Click or drop a new file to replace</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 py-4">
                  <div className="h-12 w-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                    <UploadCloud className="h-6 w-6 text-accent" />
                  </div>
                  <p className="text-sm font-semibold text-white">Drag &amp; drop an image here</p>
                  <p className="text-xs text-gray-500">or click to browse your device</p>
                </div>
              )}
            </div>
            <Input
              value={draft.cover}
              onChange={(e) => setDraft({ ...draft, cover: e.target.value })}
              placeholder="…or paste a manual image URL (e.g. /himalayan-sync-photo/default-hero.jpg)"
              className="bg-[#0a0a0f] border-white/10 mt-2 text-xs"
            />
          </div>
          <div>
            <Label>Excerpt</Label>
            <Textarea
              value={draft.excerpt}
              onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
              className="bg-[#0a0a0f] border-white/10 mt-1"
              rows={2}
              placeholder="Brief summary of the article…"
            />
          </div>
          <div>
            <Label>Body (HTML / Text allowed)</Label>
            <Textarea
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              className="bg-[#0a0a0f] border-white/10 mt-1 font-mono text-xs"
              rows={10}
              placeholder="Full article content…"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} className="bg-transparent border-white/10 text-gray-300">
            Cancel
          </Button>
          <Button onClick={onSave} className="bg-accent text-accent-foreground hover:bg-accent/90">
            {editingSlug ? "Save changes" : "Publish"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BlogModal;
