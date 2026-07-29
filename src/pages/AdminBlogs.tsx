import { useEffect, useState, useRef, DragEvent } from "react";
import { motion } from "framer-motion";
import { Plus, Edit3, Trash2, FileText, Calendar, UploadCloud, Loader2 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { blogPosts as seedPosts, type BlogPost } from "@/data/blogPosts";

const STORAGE_KEY = "hs_admin_blog_posts";
const STORAGE_BUCKET = "adventure-images";

const loadPosts = (): BlogPost[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as BlogPost[];
  } catch {
    /* ignore */
  }
  return seedPosts;
};

const savePosts = (posts: BlogPost[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  } catch {
    /* quota */
  }
};

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const emptyDraft = (): BlogPost => ({
  slug: "",
  title: "",
  category: "Trekking Guide",
  date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }),
  readTime: "5 min read",
  cover: "",
  excerpt: "",
  body: "",
});

const AdminBlogs = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<BlogPost>(emptyDraft());
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPosts(loadPosts());
  }, []);

  const uploadCoverFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please drop an image file");
      return;
    }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `blog-covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, { cacheControl: "3600", upsert: false });
      if (upErr) {
        console.error("[blog upload]", { bucket: STORAGE_BUCKET, path, error: upErr });
        if (/bucket.*not.*found/i.test(upErr.message)) {
          toast.error(`Bucket "${STORAGE_BUCKET}" not found. Create it in Supabase → Storage as a public bucket, then retry.`);
        } else {
          toast.error(`Upload failed: ${upErr.message}`);
        }
        return;
      }
      const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
      setDraft((d) => ({ ...d, cover: data.publicUrl }));
      toast.success("Cover uploaded");
    } catch (err: any) {
      console.error("[blog upload]", err);
      toast.error(err?.message ?? "Upload failed");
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

  const persist = (next: BlogPost[]) => {
    setPosts(next);
    savePosts(next);
  };

  const startCreate = () => {
    setDraft(emptyDraft());
    setEditingSlug(null);
    setOpen(true);
  };

  const startEdit = (p: BlogPost) => {
    setDraft({ ...p });
    setEditingSlug(p.slug);
    setOpen(true);
  };

  const submit = () => {
    if (!draft.title.trim()) {
      toast.error("Title is required");
      return;
    }
    const finalSlug = draft.slug.trim() || slugify(draft.title);
    const final: BlogPost = { ...draft, slug: finalSlug };

    if (editingSlug) {
      persist(posts.map((p) => (p.slug === editingSlug ? final : p)));
      toast.success("Article updated");
    } else {
      if (posts.some((p) => p.slug === finalSlug)) {
        toast.error("An article with this slug already exists");
        return;
      }
      persist([final, ...posts]);
      toast.success("Article published");
    }
    setOpen(false);
  };

  const remove = (slug: string) => {
    if (!confirm("Delete this article? This cannot be undone.")) return;
    persist(posts.filter((p) => p.slug !== slug));
    toast.success("Article removed");
  };

  return (
    <AdminLayout
      title="Blog Manager"
      icon={<FileText className="h-5 w-5 text-accent" />}
      actions={
        <Button
          onClick={startCreate}
          className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl"
        >
          <Plus className="h-4 w-4 mr-2" /> New Article
        </Button>
      }
    >
      <div className="p-6">
        {posts.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            No articles yet. Click <span className="text-accent">New Article</span> to publish your first post.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {posts.map((p, i) => (
              <motion.div
                key={p.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden flex flex-col"
              >
                {p.cover && (
                  <div className="aspect-video bg-black/40 overflow-hidden">
                    <img src={p.cover} alt={p.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-accent font-semibold mb-2">
                    {p.category}
                  </p>
                  <h3 className="font-bold text-white text-lg mb-2 line-clamp-2">{p.title}</h3>
                  <p className="text-sm text-gray-400 line-clamp-2 mb-4 flex-1">{p.excerpt}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                    <Calendar className="h-3 w-3" /> {p.date}
                    <span>·</span>
                    <span>{p.readTime}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => startEdit(p)}
                      className="flex-1 bg-transparent border-white/10 text-gray-300 hover:bg-white/10"
                    >
                      <Edit3 className="h-3 w-3 mr-1" /> Edit
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => remove(p.slug)}
                      className="bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/20"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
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
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category</Label>
                <Input
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  className="bg-[#0a0a0f] border-white/10 mt-1"
                />
              </div>
              <div>
                <Label>Reading time</Label>
                <Input
                  value={draft.readTime}
                  onChange={(e) => setDraft({ ...draft, readTime: e.target.value })}
                  className="bg-[#0a0a0f] border-white/10 mt-1"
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
                    <p className="text-sm text-gray-400">Uploading to {STORAGE_BUCKET}…</p>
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
                placeholder="…or paste an image URL"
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
              />
            </div>
            <div>
              <Label>Body (HTML allowed)</Label>
              <Textarea
                value={draft.body}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                className="bg-[#0a0a0f] border-white/10 mt-1 font-mono text-xs"
                rows={10}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} className="bg-transparent border-white/10 text-gray-300">
              Cancel
            </Button>
            <Button onClick={submit} className="bg-accent text-accent-foreground hover:bg-accent/90">
              {editingSlug ? "Save changes" : "Publish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminBlogs;
