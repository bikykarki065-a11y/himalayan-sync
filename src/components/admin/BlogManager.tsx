import { useState, useId, useRef, DragEvent } from "react";
import {
  Plus, Edit3, Trash2, Save, FileText, Calendar, Eye, EyeOff,
  Image as ImageIcon, UploadCloud, Loader2, RefreshCw, X, Check,
  ExternalLink, Sparkles, BookOpen, Clock, User, Tag
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useBlogs } from "@/hooks/useBlogs";
import {
  BlogItem,
  slugify,
  calculateReadTime,
  upsertLocalBlog,
  deleteLocalBlog,
  toggleLocalBlogPublished,
  notifyBlogsChanged
} from "@/lib/blogsStorage";

type BlogDraft = {
  id?: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  cover_image: string;
  read_time: string;
  author: string;
  is_published: boolean;
};

const CATEGORIES = [
  "Trekking Guide",
  "Preparation",
  "Safety",
  "Client Stories",
  "Culture & Nature",
  "Peak Climbing",
  "Expedition Logistics"
];

const PRESET_COVERS = [
  { label: "Everest Valley", url: "https://images.unsplash.com/photo-1486911278844-a81c5267e227?auto=format&fit=crop&w=1920&q=80" },
  { label: "Annapurna Peaks", url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=80" },
  { label: "High Alpine Snow", url: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=80" },
  { label: "Ama Dablam Sunrise", url: "/himalayan-sync photo/Ama Dablam Expedition 1.jpg" },
  { label: "Annapurna Circuit", url: "/himalayan-sync photo/Annapurna Circuit Trek 1.jpg" },
];

const emptyDraft = (): BlogDraft => ({
  title: "",
  slug: "",
  category: "Trekking Guide",
  excerpt: "",
  content: "",
  cover_image: PRESET_COVERS[0].url,
  read_time: "5 min read",
  author: "Himalayan Sync Team",
  is_published: true,
});

export const BlogManager = () => {
  const { blogs, loading, error, refetch } = useBlogs(false);
  const [draft, setDraft] = useState<BlogDraft>(emptyDraft());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [autoSlug, setAutoSlug] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formId = useId();

  const handleOpenAdd = () => {
    setDraft(emptyDraft());
    setEditingId(null);
    setAutoSlug(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b: BlogItem) => {
    setDraft({
      id: b.id,
      title: b.title,
      slug: b.slug,
      category: b.category,
      excerpt: b.excerpt,
      content: b.content || b.body || "",
      cover_image: b.cover_image || b.cover || "",
      read_time: b.read_time || b.readTime || "5 min read",
      author: b.author || "Himalayan Sync Team",
      is_published: b.is_published,
    });
    setEditingId(b.id);
    setAutoSlug(false);
    setIsModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setDraft((prev) => ({
      ...prev,
      title: val,
      slug: autoSlug ? slugify(val) : prev.slug,
    }));
  };

  const handleContentChange = (val: string) => {
    setDraft((prev) => ({
      ...prev,
      content: val,
      read_time: calculateReadTime(val),
    }));
  };

  const uploadCoverFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (JPEG, PNG, WebP)");
      return;
    }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `blog-covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const buckets = ["blog-images", "adventure-images"];

      let publicUrl = "";
      for (const bucket of buckets) {
        const { error: upErr } = await supabase.storage
          .from(bucket)
          .upload(path, file, { cacheControl: "3600", upsert: true });

        if (!upErr) {
          const { data } = supabase.storage.from(bucket).getPublicUrl(path);
          publicUrl = data.publicUrl;
          break;
        }
      }

      if (publicUrl) {
        setDraft((d) => ({ ...d, cover_image: publicUrl }));
        toast.success("Cover photo uploaded successfully!");
      } else {
        toast.info("Supabase storage policy restriction. You can select a preset or paste a public URL.");
      }
    } catch (err: any) {
      toast.error(err?.message || "Storage upload failed. Please use an image URL.");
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

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!draft.title.trim()) {
      return toast.error("Please enter an article title");
    }
    const finalSlug = (draft.slug.trim() || slugify(draft.title)).toLowerCase();
    if (!finalSlug) {
      return toast.error("Please provide a valid slug");
    }
    if (!draft.excerpt.trim()) {
      return toast.error("Please provide an article excerpt for card previews");
    }
    if (!draft.content.trim()) {
      return toast.error("Please write the article content body");
    }

    setSaving(true);

    const articleId = editingId || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `blog-${Date.now()}`);

    const itemToSave: BlogItem = {
      id: articleId,
      title: draft.title.trim(),
      slug: finalSlug,
      category: draft.category.trim() || "Trekking Guide",
      excerpt: draft.excerpt.trim(),
      content: draft.content.trim(),
      cover_image: draft.cover_image || PRESET_COVERS[0].url,
      read_time: draft.read_time.trim() || calculateReadTime(draft.content),
      author: draft.author.trim() || "Himalayan Sync Team",
      is_published: draft.is_published,
      published_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    // 1. Immediately persist to localStorage for instant UI response and offline fallback
    upsertLocalBlog(itemToSave);
    notifyBlogsChanged();

    // 2. Persist to Supabase
    let sbSuccess = false;
    let sbErrorMsg = "";

    try {
      const payload: Record<string, any> = {
        title: itemToSave.title,
        slug: itemToSave.slug,
        category: itemToSave.category,
        excerpt: itemToSave.excerpt,
        content: itemToSave.content,
        cover_image: itemToSave.cover_image,
        read_time: itemToSave.read_time,
        author: itemToSave.author,
        is_published: itemToSave.is_published,
        published_at: itemToSave.published_at,
      };

      if (editingId) {
        const { error: updateError } = await (supabase.from as any)("blogs")
          .update(payload)
          .eq("id", editingId);
        if (updateError) {
          sbErrorMsg = updateError.message;
        } else {
          sbSuccess = true;
        }
      } else {
        payload.id = itemToSave.id;
        const { error: insertError } = await (supabase.from as any)("blogs")
          .insert(payload);
        if (insertError) {
          sbErrorMsg = insertError.message;
        } else {
          sbSuccess = true;
        }
      }
    } catch (err: any) {
      sbErrorMsg = err?.message || "Connection error";
    }

    setSaving(false);
    setIsModalOpen(false);
    setEditingId(null);

    if (sbSuccess) {
      toast.success(editingId ? "Article updated in database & local storage" : "New article published successfully!");
      refetch();
    } else {
      toast.info(
        editingId
          ? "Updated in local storage (Supabase notice: offline/pending sync)"
          : "Saved in local storage and live on site (Supabase notice: offline/pending sync)"
      );
    }
  };

  const handleTogglePublish = async (blog: BlogItem) => {
    // 1. Immediate local update
    toggleLocalBlogPublished(blog.id);
    notifyBlogsChanged();

    const nextState = !blog.is_published;
    toast.success(nextState ? `Published "${blog.title}"` : `Unpublished "${blog.title}"`);

    // 2. Sync to Supabase in background
    try {
      await (supabase.from as any)("blogs")
        .update({ is_published: nextState })
        .eq("id", blog.id);
    } catch {
      // Offline fallback handled
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Permanently delete "${title}"? This cannot be undone.`)) {
      return;
    }

    // 1. Immediate local deletion
    deleteLocalBlog(id);
    notifyBlogsChanged();
    toast.success("Article deleted");

    // 2. Sync deletion to Supabase
    try {
      await (supabase.from as any)("blogs")
        .delete()
        .eq("id", id);
      refetch();
    } catch {
      // Offline fallback handled
    }
  };

  const filteredBlogs = blogs.filter((b) => {
    const q = searchTerm.toLowerCase();
    return (
      b.title.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.slug.toLowerCase().includes(q) ||
      b.excerpt.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* ── Top Header Bar ── */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                Blog &amp; Article Manager
                <Badge className="bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-semibold">
                  {blogs.length} Articles
                </Badge>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Manage, publish, and format field notes, trek guides, and trail wisdom for /blog and /blog/[slug].
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              onClick={refetch}
              variant="outline"
              size="sm"
              className="border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200"
              title="Refresh articles"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
            <Button
              onClick={handleOpenAdd}
              size="sm"
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl px-4 flex-1 sm:flex-none shadow-lg shadow-blue-600/20"
            >
              <Plus className="h-4 w-4 mr-1.5" /> New Article
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex items-center gap-3">
          <Input
            placeholder="Search by title, category, author, or excerpt..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-slate-950/60 border-slate-700/80 text-white placeholder:text-slate-500 text-sm rounded-xl max-w-md"
          />
          {searchTerm && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchTerm("")}
              className="text-slate-400 hover:text-white text-xs"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* ── Table / Grid of Articles ── */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {loading && blogs.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-3 text-blue-500" />
            <p className="text-sm">Loading articles...</p>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <BookOpen className="h-10 w-10 mx-auto mb-3 text-slate-600" />
            <h3 className="text-base font-semibold text-slate-200">No articles found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchTerm
                ? "No articles match your search criteria."
                : "Click 'New Article' above to write and publish your first expedition journal."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/70 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Cover</th>
                  <th className="py-3.5 px-4">Title &amp; Slug</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Author &amp; Read Time</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredBlogs.map((b) => {
                  const cover = b.cover_image || b.cover || PRESET_COVERS[0].url;

                  return (
                    <tr key={b.id || b.slug} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 w-28">
                        <div className="relative aspect-video w-24 rounded-lg overflow-hidden bg-slate-800 border border-slate-700 shadow-sm">
                          <img
                            src={cover}
                            alt={b.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = PRESET_COVERS[0].url;
                            }}
                          />
                        </div>
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <p className="font-semibold text-white line-clamp-1">{b.title}</p>
                        <p className="text-xs text-slate-400 line-clamp-1 mt-0.5 font-mono">
                          /blog/{b.slug}
                        </p>
                        {b.excerpt && (
                          <p className="text-xs text-slate-500 line-clamp-1 mt-1">
                            {b.excerpt}
                          </p>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <Badge
                          variant="outline"
                          className="border-slate-700 bg-slate-800/60 text-slate-300 text-xs font-semibold"
                        >
                          {b.category}
                        </Badge>
                      </td>

                      <td className="py-3 px-4">
                        <p className="text-xs font-medium text-slate-200">{b.author}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{b.read_time}</p>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={b.is_published}
                            onCheckedChange={() => handleTogglePublish(b)}
                            title={b.is_published ? "Published (Click to hide)" : "Draft (Click to publish)"}
                          />
                          <span
                            className={`text-xs font-medium ${
                              b.is_published ? "text-emerald-400" : "text-slate-500"
                            }`}
                          >
                            {b.is_published ? "Published" : "Draft"}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right space-x-1">
                        <a
                          href={`/blog/${b.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 h-8 w-8 rounded-lg p-0 transition-colors"
                          title="View on site"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenEdit(b)}
                          className="text-slate-300 hover:text-white hover:bg-slate-800 h-8 w-8 p-0"
                          title="Edit article"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(b.id, b.title)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 w-8 p-0"
                          title="Delete article"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ══════════════ ADD / EDIT MODAL ══════════════ */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-500" />
                <h2 className="text-xl font-bold text-white">
                  {editingId ? "Edit Blog Article" : "Write New Blog Article"}
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              {/* 1. Title & URL Slug */}
              <div>
                <Label htmlFor={`${formId}-title`} className="text-xs font-semibold text-slate-300">
                  Article Title *
                </Label>
                <Input
                  id={`${formId}-title`}
                  value={draft.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder='e.g., "Best Time to Trek Everest Base Camp"'
                  className="mt-1 bg-slate-950 border-slate-700 text-white text-base font-semibold"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor={`${formId}-slug`} className="text-xs font-semibold text-slate-300">
                    URL Slug *
                  </Label>
                  <label className="text-[11px] text-slate-400 flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoSlug}
                      onChange={(e) => setAutoSlug(e.target.checked)}
                      className="rounded border-slate-700"
                    />
                    Auto-generate from title
                  </label>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-slate-500 font-mono">/blog/</span>
                  <Input
                    id={`${formId}-slug`}
                    value={draft.slug}
                    onChange={(e) => {
                      setAutoSlug(false);
                      setDraft({ ...draft, slug: slugify(e.target.value) });
                    }}
                    placeholder="best-time-to-trek-everest-base-camp"
                    className="bg-slate-950 border-slate-700 text-white font-mono text-xs"
                    required
                  />
                </div>
              </div>

              {/* 2. Category & Read Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor={`${formId}-cat`} className="text-xs font-semibold text-slate-300">
                    Category *
                  </Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      id={`${formId}-cat`}
                      value={draft.category}
                      onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                      placeholder="e.g. Trekking Guide"
                      className="bg-slate-950 border-slate-700 text-white"
                      required
                    />
                  </div>
                  {/* Category chips */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setDraft({ ...draft, category: cat })}
                        className={`text-[11px] px-2 py-0.5 rounded-full border transition-colors ${
                          draft.category === cat
                            ? "bg-blue-600/30 text-blue-300 border-blue-500/50"
                            : "bg-slate-800 text-slate-400 border-slate-700 hover:text-white"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor={`${formId}-read`} className="text-xs font-semibold text-slate-300">
                    Read Time &amp; Author
                  </Label>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <Input
                      id={`${formId}-read`}
                      value={draft.read_time}
                      onChange={(e) => setDraft({ ...draft, read_time: e.target.value })}
                      placeholder="5 min read"
                      className="bg-slate-950 border-slate-700 text-white text-xs"
                    />
                    <Input
                      value={draft.author}
                      onChange={(e) => setDraft({ ...draft, author: e.target.value })}
                      placeholder="Author name"
                      className="bg-slate-950 border-slate-700 text-white text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Cover Image Upload / Picker */}
              <div>
                <Label className="text-xs font-semibold text-slate-300">
                  Cover Image (Upload or select high-res photo)
                </Label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`mt-1.5 cursor-pointer rounded-2xl border-2 border-dashed p-4 flex flex-col items-center justify-center transition-all ${
                    dragOver
                      ? "border-blue-500 bg-blue-500/10"
                      : "border-slate-700 bg-slate-950/60 hover:border-slate-500 hover:bg-slate-950"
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
                    <div className="flex flex-col items-center py-2">
                      <Loader2 className="h-6 w-6 animate-spin text-blue-500 mb-1" />
                      <p className="text-xs text-slate-400">Uploading cover photo...</p>
                    </div>
                  ) : draft.cover_image ? (
                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
                      <div className="aspect-video w-36 rounded-lg overflow-hidden bg-black shrink-0 border border-slate-700">
                        <img
                          src={draft.cover_image}
                          alt="Cover preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-left flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{draft.cover_image}</p>
                        <p className="text-[11px] text-blue-400 mt-1">Click or drag image file here to replace</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-3 text-center">
                      <UploadCloud className="h-7 w-7 text-blue-400 mb-1" />
                      <p className="text-xs font-semibold text-white">Drag &amp; drop article cover photo here</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">or click to browse local files</p>
                    </div>
                  )}
                </div>

                <div className="mt-2 flex gap-2">
                  <Input
                    value={draft.cover_image}
                    onChange={(e) => setDraft({ ...draft, cover_image: e.target.value })}
                    placeholder="…or paste direct image URL (https://... or /himalayan-sync photo/...)"
                    className="bg-slate-950 border-slate-700 text-white text-xs"
                  />
                </div>

                {/* Preset cover quick chips */}
                <div className="flex items-center gap-2 mt-2 overflow-x-auto pb-1 text-xs text-slate-400">
                  <span className="text-[10px] uppercase font-bold shrink-0">Presets:</span>
                  {PRESET_COVERS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setDraft({ ...draft, cover_image: preset.url })}
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[11px] hover:text-white hover:border-slate-500 transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Excerpt */}
              <div>
                <Label htmlFor={`${formId}-excerpt`} className="text-xs font-semibold text-slate-300">
                  Excerpt (Card preview snippet) *
                </Label>
                <Textarea
                  id={`${formId}-excerpt`}
                  rows={2}
                  value={draft.excerpt}
                  onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
                  placeholder="A concise 1–2 sentence overview displayed on blog cards and search engines…"
                  className="mt-1 bg-slate-950 border-slate-700 text-white text-sm"
                  required
                />
              </div>

              {/* 5. Content Body (Markdown / HTML) */}
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor={`${formId}-content`} className="text-xs font-semibold text-slate-300">
                    Content Body (Full article — HTML or Markdown allowed) *
                  </Label>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {draft.content ? `${draft.content.split(/\s+/).filter(Boolean).length} words` : "0 words"}
                  </span>
                </div>
                <Textarea
                  id={`${formId}-content`}
                  rows={12}
                  value={draft.content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  placeholder="Write the full article content here. Supports HTML (<h2>, <p>, <ul>) or standard Markdown (## Headings, **bold**, - lists)…"
                  className="mt-1 bg-slate-950 border-slate-700 text-white text-sm font-mono leading-relaxed"
                  required
                />
              </div>

              {/* 6. Publish Toggle */}
              <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold text-white block">Published Status</span>
                  <span className="text-xs text-slate-400">
                    Immediately show this article on /blog and the home showcase
                  </span>
                </div>
                <Switch
                  checked={draft.is_published}
                  onCheckedChange={(checked) => setDraft({ ...draft, is_published: checked })}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 shadow-lg shadow-blue-600/20"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" /> Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" /> {editingId ? "Save Changes" : "Publish Article"}
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogManager;
