import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Upload, Trash2, Image as ImageIcon, Loader2, Video, Star, Link2,
  Search, ChevronDown, Edit3, X, LogOut, LayoutGrid, Music, Film, Layers,
  Replace, Type, Sparkles, Home,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { hasLocalAdminAccess } from "@/lib/adminBypass";
import { toast } from "sonner";
type Adventure = any;
type GalleryRow = {
  id: string;
  adventure_id: string | null;
  image_url: string;
  caption: string | null;
  sort_order: number;
  [k: string]: any;
};

interface GalleryItem extends GalleryRow {
  media_type: string;
  video_url: string | null;
  is_featured: boolean;
}

type TabKey = "all" | "image" | "video" | "audio";
type SortKey = "newest" | "oldest" | "featured";

const getVideoThumbnail = (url: string): string | null => {
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (ytMatch) return `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`;
  return null;
};

const AdminGallery = () => {
  const { adventureId } = useParams();
  const navigate = useNavigate();
  const [adventure, setAdventure] = useState<Adventure | null>(null);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [uploading, setUploading] = useState(false);

  // Upload modal
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadTab, setUploadTab] = useState<"file" | "url" | "audio">("file");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoCaption, setVideoCaption] = useState("");
  const [collectionTag, setCollectionTag] = useState("");
  const [addingVideo, setAddingVideo] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  // Filters
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [collection, setCollection] = useState<string>("all");
  const [searchQ, setSearchQ] = useState("");

  // Edit modal
  const [editTarget, setEditTarget] = useState<GalleryItem | null>(null);
  const [editCaption, setEditCaption] = useState("");

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);

  // Replace photo (file picker via hidden input ref)
  const [replaceTarget, setReplaceTarget] = useState<GalleryItem | null>(null);
  const [replacing, setReplacing] = useState(false);

  // Replace video URL modal
  const [replaceVideoTarget, setReplaceVideoTarget] = useState<GalleryItem | null>(null);
  const [replaceVideoUrl, setReplaceVideoUrl] = useState("");

  // Track recently uploaded items (for Forest Green highlight)
  const [recentIds, setRecentIds] = useState<Set<string>>(new Set());

  // Active card (Slate Gray highlight on click)
  const [activeId, setActiveId] = useState<string | null>(null);

  // Site-wide hero media override (localStorage-backed; works without schema changes)
  const HERO_OVERRIDE_KEY = "site_hero_media_v1";
  const [heroUrl, setHeroUrl] = useState<string | null>(() => {
    try {
      const raw = localStorage.getItem(HERO_OVERRIDE_KEY);
      if (!raw) return null;
      return JSON.parse(raw)?.url ?? null;
    } catch { return null; }
  });

  const assignAsSiteHero = (item: GalleryItem) => {
    const isVideo = item.media_type === "video";
    // Public hero <video> tag only supports direct video files (mp4/webm), not YouTube embed URLs.
    if (isVideo && !/\.(mp4|webm|mov)(\?|$)/i.test(item.video_url || "")) {
      toast.error("YouTube/Vimeo links can't be used as the hero background. Upload an MP4 or pick a photo.");
      return;
    }
    const payload = isVideo
      ? { type: "video" as const, url: item.video_url || item.image_url }
      : { type: "image" as const, url: item.image_url };
    try {
      localStorage.setItem(HERO_OVERRIDE_KEY, JSON.stringify(payload));
      setHeroUrl(payload.url);
      toast.success("Set as site hero background");
    } catch {
      toast.error("Could not save hero override");
    }
  };

  const clearSiteHero = () => {
    localStorage.removeItem(HERO_OVERRIDE_KEY);
    setHeroUrl(null);
    toast.success("Hero reset to default");
  };

  // Per-trip hero override: writes localStorage.trip_hero_<slug> consumed by TripPage
  const assignAsTripHero = (item: GalleryItem) => {
    if (!adventure?.slug) return;
    const url = item.media_type === "video" ? (item.video_url || item.image_url) : item.image_url;
    if (item.media_type === "video" && !/\.(mp4|webm|mov)(\?|$)/i.test(url || "")) {
      toast.error("YouTube/Vimeo links can't autoplay as a trip hero. Use an MP4 or a photo.");
      return;
    }
    try {
      localStorage.setItem(`trip_hero_${adventure.slug}`, JSON.stringify({ url }));
      toast.success(`Set as hero for ${adventure.title}`);
    } catch {
      toast.error("Could not save trip hero");
    }
  };

  useEffect(() => {
    if (!hasLocalAdminAccess()) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!session) navigate("/admin/login");
      }).catch(() => {});
    }

    if (adventureId) {
      fetchData();
    } else {
      fetchAllMedia();
    }
  }, [adventureId, navigate]);

  const fetchData = async () => {
    const [advRes, galRes] = await Promise.all([
      supabase.from("adventures").select("*").eq("id", adventureId!).single(),
      supabase.from("adventure_gallery").select("*").eq("adventure_id", adventureId!).order("sort_order"),
    ]);
    if (advRes.data) setAdventure(advRes.data);
    if (galRes.data) setGallery(galRes.data as unknown as GalleryItem[]);
  };

  const fetchAllMedia = async () => {
    const { data } = await supabase
      .from("adventure_gallery")
      .select("*, adventures(title, slug)")
      .order("created_at", { ascending: false });
    if (data) {
      setGallery(data as unknown as GalleryItem[]);
    }
    setAdventure(null);
  };

  const uploadGalleryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !adventure) return;
    setUploading(true);
    const newIds: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.name.split(".").pop();
      const fileName = `${Date.now()}-${i}.${ext}`;
      const path = `${adventure.slug}/gallery/${fileName}`;
      const { error: uploadErr } = await supabase.storage.from("adventure-images").upload(path, file);
      if (uploadErr) { toast.error(`Failed to upload ${file.name}`); continue; }
      const { data: urlData } = supabase.storage.from("adventure-images").getPublicUrl(path);
      const { data: inserted } = await supabase.from("adventure_gallery").insert({
        adventure_id: adventure.id,
        image_url: urlData.publicUrl,
        sort_order: gallery.length + i,
        media_type: "image",
        caption: collectionTag || null,
      }).select("id").single();
      if (inserted?.id) newIds.push(inserted.id);
    }
    toast.success("Media uploaded!");
    setRecentIds((prev) => new Set([...prev, ...newIds]));
    setUploading(false);
    setUploadOpen(false);
    setCollectionTag("");
    fetchData();
    // Clear "new" highlight after 8s
    setTimeout(() => setRecentIds(new Set()), 8000);
  };

  const uploadAudioFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !adventure) return;
    setUploadingAudio(true);
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.name.split(".").pop();
      const fileName = `${Date.now()}-${i}.${ext}`;
      const path = `${adventure.slug}/audio/${fileName}`;
      const { error: uploadErr } = await supabase.storage.from("adventure-images").upload(path, file, {
        contentType: file.type,
      });
      if (uploadErr) { toast.error(`Failed to upload ${file.name}`); continue; }
      const { data: urlData } = supabase.storage.from("adventure-images").getPublicUrl(path);
      await supabase.from("adventure_gallery").insert({
        adventure_id: adventure.id,
        image_url: urlData.publicUrl,
        video_url: urlData.publicUrl,
        media_type: "audio",
        sort_order: gallery.length + i,
        caption: collectionTag || file.name.replace(/\.[^.]+$/, ""),
      });
    }
    toast.success("Audio uploaded!");
    setUploadingAudio(false);
    setUploadOpen(false);
    setCollectionTag("");
    fetchData();
  };

  const addVideoUrl = async () => {
    if (!videoUrl.trim() || !adventure) return;
    const isYt = /youtube\.com|youtu\.be/.test(videoUrl);
    const isVimeo = /vimeo\.com/.test(videoUrl);
    if (!isYt && !isVimeo) {
      toast.error("Please enter a valid YouTube or Vimeo URL.");
      return;
    }
    setAddingVideo(true);
    const thumb = getVideoThumbnail(videoUrl) || "";
    await supabase.from("adventure_gallery").insert({
      adventure_id: adventure.id,
      image_url: thumb,
      video_url: videoUrl.trim(),
      media_type: "video",
      sort_order: gallery.length,
      caption: videoCaption || collectionTag || null,
    });
    toast.success("Video added!");
    setVideoUrl("");
    setVideoCaption("");
    setCollectionTag("");
    setAddingVideo(false);
    setUploadOpen(false);
    fetchData();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await supabase.from("adventure_gallery").delete().eq("id", deleteTarget.id);
    toast.success("Item removed");
    setDeleteTarget(null);
    fetchData();
  };

  // Replace existing photo: uploads new Storage object + updates DB row's public_url
  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replaceTarget || !adventure) return;
    setReplacing(true);
    try {
      const ext = file.name.split(".").pop();
      const fileName = `${Date.now()}-replaced.${ext}`;
      const path = `${adventure.slug}/gallery/${fileName}`;
      const { error: upErr } = await supabase.storage
        .from("adventure-images")
        .upload(path, file, { upsert: true, contentType: file.type });
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from("adventure-images").getPublicUrl(path);
      const { error: dbErr } = await supabase
        .from("adventure_gallery")
        .update({ image_url: urlData.publicUrl })
        .eq("id", replaceTarget.id);
      if (dbErr) throw dbErr;
      toast.success("Existence replaced");
      setRecentIds((prev) => new Set([...prev, replaceTarget.id]));
      setTimeout(() => setRecentIds(new Set()), 8000);
      setReplaceTarget(null);
      fetchData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Replace failed");
    } finally {
      setReplacing(false);
      e.target.value = "";
    }
  };

  // Replace video URL in place
  const submitReplaceVideoUrl = async () => {
    if (!replaceVideoTarget || !replaceVideoUrl.trim()) return;
    const url = replaceVideoUrl.trim();
    if (!/youtube\.com|youtu\.be|vimeo\.com/.test(url)) {
      toast.error("Please enter a valid YouTube or Vimeo URL.");
      return;
    }
    const thumb = getVideoThumbnail(url) || replaceVideoTarget.image_url;
    const { error } = await supabase
      .from("adventure_gallery")
      .update({ video_url: url, image_url: thumb })
      .eq("id", replaceVideoTarget.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Video replaced");
    setRecentIds((prev) => new Set([...prev, replaceVideoTarget.id]));
    setTimeout(() => setRecentIds(new Set()), 8000);
    setReplaceVideoTarget(null);
    setReplaceVideoUrl("");
    fetchData();
  };

  const setFeatured = async (item: GalleryItem) => {
    await supabase
      .from("adventure_gallery")
      .update({ is_featured: false })
      .eq("adventure_id", adventure!.id);
    await supabase
      .from("adventure_gallery")
      .update({ is_featured: true })
      .eq("id", item.id);
    if (item.media_type === "image") {
      await supabase.from("adventures").update({ main_image: item.image_url }).eq("id", adventure!.id);
    }
    toast.success("Featured set!");
    fetchData();
  };

  const saveEdit = async () => {
    if (!editTarget) return;
    await supabase
      .from("adventure_gallery")
      .update({ caption: editCaption || null })
      .eq("id", editTarget.id);
    toast.success("Updated");
    setEditTarget(null);
    fetchData();
  };

  // Counts
  const counts = useMemo(() => {
    const all = gallery.length;
    const image = gallery.filter((g) => g.media_type !== "video" && g.media_type !== "audio").length;
    const video = gallery.filter((g) => g.media_type === "video").length;
    const audio = gallery.filter((g) => g.media_type === "audio").length;
    return { all, image, video, audio };
  }, [gallery]);

  // Collections (derived from caption tags)
  const collections = useMemo(() => {
    const set = new Set<string>();
    gallery.forEach((g) => g.caption && set.add(g.caption));
    return Array.from(set);
  }, [gallery]);

  // Filtered + sorted
  const filtered = useMemo(() => {
    let arr = [...gallery];
    if (activeTab === "image") arr = arr.filter((g) => g.media_type !== "video" && g.media_type !== "audio");
    if (activeTab === "video") arr = arr.filter((g) => g.media_type === "video");
    if (activeTab === "audio") arr = arr.filter((g) => g.media_type === "audio");
    if (collection !== "all") arr = arr.filter((g) => g.caption === collection);
    if (searchQ.trim()) {
      const q = searchQ.toLowerCase();
      arr = arr.filter((g) => (g.caption || "").toLowerCase().includes(q));
    }
    if (sortBy === "newest") arr.sort((a, b) => (b.sort_order ?? 0) - (a.sort_order ?? 0));
    if (sortBy === "oldest") arr.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    if (sortBy === "featured") arr.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
    return arr;
  }, [gallery, activeTab, collection, searchQ, sortBy]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  // Loading state only when we have an adventureId but no adventure data yet
  if (adventureId && !adventure) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  const TabBtn = ({ k, label, count, icon: Icon }: { k: TabKey; label: string; count: number; icon: React.ElementType }) => {
    const active = activeTab === k;
    return (
      <button
        onClick={() => setActiveTab(k)}
        className={`flex items-center gap-2 px-1 pb-3 text-sm font-medium border-b-2 transition-colors ${
          active ? "border-gray-900 text-gray-900" : "border-transparent text-gray-500 hover:text-gray-800"
        }`}
      >
        <Icon className="h-4 w-4" />
        <span>{label}</span>
        <span className={`text-xs ${active ? "text-gray-900" : "text-gray-400"}`}>{count}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-wide text-gray-900">GALLERY</span>
            <span className="text-[10px] font-bold bg-gray-900 text-white px-1.5 py-0.5 rounded">SYSTEM</span>
          </div>
          <nav className="hidden md:flex items-center gap-7 text-sm">
            <span className="text-gray-900 font-medium border-b-2 border-gray-900 pb-1">Gallery</span>
            <button onClick={() => setUploadOpen(true)} className="text-gray-500 hover:text-gray-900">Upload</button>
            <Link to="/admin/inventory" className="text-gray-500 hover:text-gray-900">My Collections</Link>
            <Link to="/admin/inventory" className="text-gray-500 hover:text-gray-900">Admin</Link>
            <button onClick={handleLogout} className="text-gray-500 hover:text-gray-900 flex items-center gap-1">
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </nav>
        </div>
      </header>

      {/* Back to inventory + adventure context */}
      <div className="max-w-7xl mx-auto px-6 pt-6">
        <button
          onClick={() => navigate("/admin/inventory")}
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to {adventureId ? "Inventory" : "Admin"}
        </button>
      </div>

      <main className="max-w-7xl mx-auto px-6 pt-4 pb-16">
        {/* Title */}
        <div className="mb-6">
          <h1 className="font-display text-4xl font-light text-foreground tracking-tight">
            {adventureId ? "Existence Editor" : "Media Library"}
          </h1>
          <p className="font-sans text-xs text-muted-foreground mt-2 uppercase tracking-widest">
            {adventureId
              ? <>{adventure?.title} <span className="text-border">·</span> /{adventure?.slug}</>
              : "All media across all adventures"}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-7 border-b border-gray-200 mb-6">
          <TabBtn k="all" label="All Media" count={counts.all} icon={Layers} />
          <TabBtn k="image" label="Images" count={counts.image} icon={ImageIcon} />
          <TabBtn k="video" label="Videos" count={counts.video} icon={Film} />
          <TabBtn k="audio" label="Audio" count={counts.audio} icon={Music} />
        </div>

        {/* Controls row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <Button
            onClick={() => setUploadOpen(true)}
            className="bg-red-500 hover:bg-red-600 text-white rounded-md gap-2 shadow-sm self-start"
          >
            <Upload className="h-4 w-4" /> Upload Media
          </Button>

          {heroUrl && (
            <div className="flex items-center gap-2 text-xs text-gray-600 bg-accent/10 border border-accent/30 rounded-md px-3 py-2 self-start">
              <Home className="h-3.5 w-3.5 text-accent" />
              <span>Custom site hero active</span>
              <button onClick={clearSiteHero} className="ml-2 text-red-500 hover:text-red-600 font-medium">Reset</button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Select value={collection} onValueChange={setCollection}>
              <SelectTrigger className="w-[180px] bg-white border-gray-200 text-gray-700 rounded-md">
                <span className="text-xs text-gray-400 mr-1">Collection</span>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                {collections.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortKey)}>
              <SelectTrigger className="w-[170px] bg-white border-gray-200 text-gray-700 rounded-md">
                <span className="text-xs text-gray-400 mr-1">Sort By</span>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="oldest">Oldest</SelectItem>
                <SelectItem value="featured">Featured</SelectItem>
              </SelectContent>
            </Select>

            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search..."
                className="pl-9 w-[200px] bg-white border-gray-200 text-gray-700 rounded-md"
              />
            </div>
          </div>
        </div>

        {/* Existence Editor — 6-col Grid of Existence */}
        {filtered.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-border rounded-xl bg-muted/30">
            <Sparkles className="h-10 w-10 mx-auto mb-3 text-heritage-slate opacity-50" />
            <p className="font-display text-lg text-foreground">No existences yet for this trek</p>
            <p className="font-sans text-xs text-muted-foreground mt-1">
              Click <span className="text-accent font-medium">Upload Media</span> to bring the first one into being.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            <AnimatePresence>
              {filtered.map((item) => {
                const isRecent = recentIds.has(item.id);
                const isActive = activeId === item.id;
                const isImage = item.media_type !== "video" && item.media_type !== "audio";
                const isVideo = item.media_type === "video";

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => setActiveId(item.id)}
                    className={`group relative aspect-square rounded-lg overflow-hidden bg-muted cursor-pointer ring-2 transition-all
                      ${isRecent ? "ring-heritage-forest shadow-[0_0_0_3px_hsl(var(--heritage-forest)/0.15)]"
                        : isActive ? "ring-heritage-slate shadow-[0_0_0_3px_hsl(var(--heritage-slate)/0.18)]"
                        : "ring-transparent hover:ring-heritage-slate/40"}`}
                  >
                    {/* Media body */}
                    {isVideo ? (
                      item.image_url ? (
                        <img src={item.image_url} alt={item.caption || ""} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-muted">
                          <Video className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )
                    ) : item.media_type === "audio" ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-muted to-secondary p-3 text-center">
                        <Music className="h-7 w-7 text-heritage-slate mb-2" />
                        <p className="font-sans text-[11px] text-foreground line-clamp-2">{item.caption || "Audio"}</p>
                      </div>
                    ) : (
                      <img src={item.image_url} alt={item.caption || ""} className="w-full h-full object-cover" />
                    )}

                    {/* Top-left media-type chip */}
                    <div className="absolute top-1.5 left-1.5 flex gap-1">
                      {isVideo && (
                        <span className="font-sans bg-foreground/85 text-background text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wider">
                          VIDEO
                        </span>
                      )}
                      {item.media_type === "audio" && (
                        <span className="font-sans bg-heritage-slate text-background text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wider">
                          AUDIO
                        </span>
                      )}
                      {isRecent && (
                        <span className="font-sans bg-heritage-forest text-background text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wider flex items-center gap-0.5">
                          <Sparkles className="h-2.5 w-2.5" /> NEW
                        </span>
                      )}
                    </div>

                    {/* Featured star */}
                    {item.is_featured && (
                      <div className="absolute top-1.5 right-1.5 bg-accent text-accent-foreground p-1 rounded-full shadow">
                        <Star className="h-3 w-3 fill-current" />
                      </div>
                    )}

                    {/* Hover overlay — backdrop blur + slate gray + 3 actions */}
                    <div className="absolute inset-0 backdrop-blur-sm bg-heritage-slate/55 opacity-0 group-hover:opacity-100 transition-all duration-200 flex flex-col items-center justify-center gap-2 p-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isVideo) {
                              setReplaceVideoTarget(item);
                              setReplaceVideoUrl(item.video_url || "");
                            } else if (isImage) {
                              setReplaceTarget(item);
                              // open the hidden file picker on next tick
                              setTimeout(() => {
                                const el = document.getElementById("replace-file-input") as HTMLInputElement | null;
                                el?.click();
                              }, 50);
                            } else {
                              toast.info("Replace not supported for audio yet");
                            }
                          }}
                          title={isVideo ? "Replace video URL" : "Replace file"}
                          className="h-9 w-9 rounded-full bg-background text-foreground shadow-lg flex items-center justify-center hover:bg-heritage-forest hover:text-background transition-colors"
                        >
                          <Replace className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditTarget(item);
                            setEditCaption(item.caption || "");
                          }}
                          title="Change title"
                          className="h-9 w-9 rounded-full bg-background text-foreground shadow-lg flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors"
                        >
                          <Type className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(item);
                          }}
                          title="Delete / remove"
                          className="h-9 w-9 rounded-full bg-background text-destructive shadow-lg flex items-center justify-center hover:bg-destructive hover:text-destructive-foreground transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {item.caption && (
                        <p className="font-sans text-[11px] text-background/95 text-center line-clamp-2 px-1 mt-1">
                          {item.caption}
                        </p>
                      )}
                      {isImage && !item.is_featured && adventureId && (
                        <button
                          onClick={(e) => { e.stopPropagation(); setFeatured(item); }}
                          className="font-sans text-[10px] text-background/80 hover:text-background underline underline-offset-2"
                        >
                          Set as featured
                        </button>
                      )}
                      <button
                        onClick={(e) => { e.stopPropagation(); assignAsSiteHero(item); }}
                        className={`font-sans text-[10px] flex items-center gap-1 px-2 py-0.5 rounded-full transition-colors ${
                          heroUrl === (isVideo ? item.video_url : item.image_url)
                            ? "bg-accent text-accent-foreground"
                            : "bg-background/20 text-background hover:bg-background/40"
                        }`}
                        title="Use as site-wide hero background"
                      >
                        <Home className="h-3 w-3" />
                        {heroUrl === (isVideo ? item.video_url : item.image_url) ? "Site Hero" : "Set as Site Hero"}
                      </button>
                      {adventureId && adventure?.slug && (
                        <button
                          onClick={(e) => { e.stopPropagation(); assignAsTripHero(item); }}
                          className="font-sans text-[10px] flex items-center gap-1 px-2 py-0.5 rounded-full bg-background/20 text-background hover:bg-background/40 transition-colors"
                          title={`Use as hero for ${adventure.title}`}
                        >
                          <Star className="h-3 w-3" />
                          Set as Trip Hero
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Hidden file input for photo replacement */}
      <input
        type="file"
        accept="image/*"
        className="hidden"
        id="replace-file-input"
        onChange={handleReplaceFile}
      />

      {/* Upload Modal */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="bg-white text-gray-900 max-w-lg">
          <DialogHeader>
            <DialogTitle>Upload Media</DialogTitle>
            <DialogDescription className="text-gray-500">
              Add images or paste a YouTube/Vimeo link. Optionally tag a Collection.
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-2 border-b border-gray-200">
            <button
              onClick={() => setUploadTab("file")}
              className={`px-3 py-2 text-sm border-b-2 ${uploadTab === "file" ? "border-red-500 text-gray-900" : "border-transparent text-gray-500"}`}
            >
              Images
            </button>
            <button
              onClick={() => setUploadTab("url")}
              className={`px-3 py-2 text-sm border-b-2 ${uploadTab === "url" ? "border-red-500 text-gray-900" : "border-transparent text-gray-500"}`}
            >
              Video URL
            </button>
            <button
              onClick={() => setUploadTab("audio")}
              className={`px-3 py-2 text-sm border-b-2 ${uploadTab === "audio" ? "border-red-500 text-gray-900" : "border-transparent text-gray-500"}`}
            >
              Audio
            </button>
          </div>

          <div className="space-y-3 pt-2">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Collection (optional)</label>
              <Input
                value={collectionTag}
                onChange={(e) => setCollectionTag(e.target.value)}
                placeholder="e.g. Everest, Annapurna, Cultural"
                className="bg-white border-gray-200"
              />
            </div>

            {uploadTab === "file" && (
              <label className="block cursor-pointer">
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center hover:border-red-300 transition-colors">
                  {uploading ? (
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
                  ) : (
                    <>
                      <Upload className="h-6 w-6 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600">Click to choose images</p>
                      <p className="text-xs text-gray-400 mt-1">Multiple files supported</p>
                    </>
                  )}
                </div>
                <input type="file" accept="image/*" multiple onChange={uploadGalleryImage} className="hidden" />
              </label>
            )}

            {uploadTab === "url" && (
              <div className="space-y-2">
                <Input
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="YouTube or Vimeo URL"
                  className="bg-white border-gray-200"
                />
                <Input
                  value={videoCaption}
                  onChange={(e) => setVideoCaption(e.target.value)}
                  placeholder="Caption (optional)"
                  className="bg-white border-gray-200"
                />
                <Button
                  onClick={addVideoUrl}
                  disabled={addingVideo || !videoUrl.trim()}
                  className="w-full bg-red-500 hover:bg-red-600 text-white gap-2"
                >
                  {addingVideo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                  Add Video
                </Button>
              </div>
            )}

            {uploadTab === "audio" && (
              <label className="block cursor-pointer">
                <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center hover:border-purple-300 transition-colors">
                  {uploadingAudio ? (
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
                  ) : (
                    <>
                      <Music className="h-6 w-6 mx-auto text-purple-500 mb-2" />
                      <p className="text-sm text-gray-600">Click to choose audio files</p>
                      <p className="text-xs text-gray-400 mt-1">MP3, WAV, M4A, OGG · Multiple files supported</p>
                    </>
                  )}
                </div>
                <input type="file" accept="audio/*" multiple onChange={uploadAudioFile} className="hidden" />
              </label>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={!!editTarget} onOpenChange={(o) => !o && setEditTarget(null)}>
        <DialogContent className="bg-white text-gray-900 max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Media</DialogTitle>
            <DialogDescription className="text-gray-500">
              Update the caption / collection tag for this item.
            </DialogDescription>
          </DialogHeader>
          {editTarget && (
            <div className="space-y-3">
              <div className="rounded-lg overflow-hidden bg-gray-100 max-h-48 flex items-center justify-center">
                {editTarget.image_url ? (
                  <img src={editTarget.image_url} alt="" className="w-full h-auto object-cover" />
                ) : (
                  <Video className="h-8 w-8 text-gray-400 my-12" />
                )}
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Caption / Collection</label>
                <Input
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  placeholder="e.g. Everest Base Camp"
                  className="bg-white border-gray-200"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTarget(null)}>Cancel</Button>
            <Button onClick={saveEdit} className="bg-gray-900 hover:bg-gray-800 text-white">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent className="bg-white text-gray-900 max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Media?</DialogTitle>
            <DialogDescription className="text-gray-500">
              This will permanently remove this item from the gallery. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button onClick={confirmDelete} className="bg-red-500 hover:bg-red-600 text-white gap-2">
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Replace Video URL Modal */}
      <Dialog open={!!replaceVideoTarget} onOpenChange={(o) => { if (!o) { setReplaceVideoTarget(null); setReplaceVideoUrl(""); } }}>
        <DialogContent className="bg-card text-card-foreground max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Replace Existence</DialogTitle>
            <DialogDescription className="font-sans text-muted-foreground">
              Paste a new YouTube or Vimeo URL to instantly replace this video.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <label className="font-sans text-xs text-muted-foreground uppercase tracking-wider block">New Video URL</label>
            <Input
              value={replaceVideoUrl}
              onChange={(e) => setReplaceVideoUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="bg-background"
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setReplaceVideoTarget(null); setReplaceVideoUrl(""); }}>
              Cancel
            </Button>
            <Button onClick={submitReplaceVideoUrl} className="bg-heritage-forest hover:bg-heritage-forest/90 text-background gap-2">
              <Replace className="h-4 w-4" /> Replace Video
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Replacing photo overlay */}
      {replacing && (
        <div className="fixed inset-0 z-50 bg-foreground/60 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-card rounded-xl px-6 py-5 flex items-center gap-3 shadow-2xl">
            <Loader2 className="h-5 w-5 animate-spin text-heritage-forest" />
            <span className="font-sans text-sm text-foreground">Replacing existence…</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminGallery;
