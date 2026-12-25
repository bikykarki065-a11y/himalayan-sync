import { useState, useId } from "react";
import {
  Plus, Trash2, Edit3, Save, Video, Star, Eye, EyeOff,
  ExternalLink, CheckCircle2, AlertCircle, RefreshCw, X, Play,
  Sparkles, ShieldCheck, Database, HardDrive
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useVideoReviews } from "@/hooks/useVideoReviews";
import {
  VideoReviewRow,
  upsertLocalVideoReview,
  deleteLocalVideoReview,
  toggleLocalVideoVisibility,
  notifyReviewsChanged
} from "@/lib/videoReviewsStorage";
import {
  extractYouTubeId,
  getYouTubeThumbnail,
  getYouTubeEmbedUrl
} from "@/lib/youtube";

type FormDraft = {
  id?: string;
  title: string;
  client_name: string;
  destination: string;
  video_url: string;
  youtube_id: string;
  thumbnail_url: string;
  description: string;
  rating: number;
  is_fullscreen: boolean;
  is_visible: boolean;
  sort_order?: number;
};

const createEmptyDraft = (sortOrder = 0): FormDraft => ({
  title: "",
  client_name: "",
  destination: "",
  video_url: "",
  youtube_id: "",
  thumbnail_url: "",
  description: "",
  rating: 5,
  is_fullscreen: true,
  is_visible: true,
  sort_order: sortOrder,
});

export const ManageVideoReviews = () => {
  const { videos, loading, error, refetch } = useVideoReviews(false);
  const [editingDraft, setEditingDraft] = useState<FormDraft | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const formId = useId();

  const handleOpenAdd = () => {
    const nextOrder = (videos.length > 0 ? Math.max(...videos.map((v) => v.sort_order || 0)) : 0) + 1;
    setEditingDraft(createEmptyDraft(nextOrder));
    setIsModalOpen(true);
  };

  const handleOpenEdit = (v: VideoReviewRow) => {
    setEditingDraft({
      id: v.id,
      title: v.title,
      client_name: v.client_name,
      destination: v.destination,
      video_url: v.video_url,
      youtube_id: v.youtube_id || extractYouTubeId(v.video_url) || "",
      thumbnail_url: v.thumbnail_url || "",
      description: v.description || "",
      rating: v.rating || 5,
      is_fullscreen: v.is_fullscreen ?? v.allow_fullscreen ?? true,
      is_visible: v.is_visible,
      sort_order: v.sort_order || 0,
    });
    setIsModalOpen(true);
  };

  const handleVideoUrlChange = (url: string) => {
    if (!editingDraft) return;
    const extractedId = extractYouTubeId(url);
    const autoThumb = extractedId && (!editingDraft.thumbnail_url || editingDraft.thumbnail_url.includes("img.youtube.com"))
      ? getYouTubeThumbnail(extractedId, "maxres")
      : editingDraft.thumbnail_url;

    setEditingDraft({
      ...editingDraft,
      video_url: url,
      youtube_id: extractedId || editingDraft.youtube_id,
      thumbnail_url: autoThumb || "",
    });
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editingDraft) return;

    if (!editingDraft.title.trim()) {
      return toast.error("Please enter the Review Title");
    }
    if (!editingDraft.client_name.trim()) {
      return toast.error("Please enter the Client Name");
    }
    if (!editingDraft.destination.trim()) {
      return toast.error("Please enter the Destination / Region");
    }
    if (!editingDraft.video_url.trim()) {
      return toast.error("Please provide a Video URL");
    }

    const parsedYtId = editingDraft.youtube_id || extractYouTubeId(editingDraft.video_url) || "";
    const finalThumbnail =
      editingDraft.thumbnail_url || (parsedYtId ? getYouTubeThumbnail(parsedYtId, "maxres") : null);

    const reviewId = editingDraft.id || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `vr-${Date.now()}`);

    const record: VideoReviewRow = {
      id: reviewId,
      title: editingDraft.title.trim(),
      client_name: editingDraft.client_name.trim(),
      destination: editingDraft.destination.trim(),
      video_url: editingDraft.video_url.trim(),
      youtube_id: parsedYtId,
      thumbnail_url: finalThumbnail,
      description: editingDraft.description?.trim() || null,
      rating: Math.min(5, Math.max(1, Math.round(editingDraft.rating || 5))),
      is_fullscreen: editingDraft.is_fullscreen,
      allow_fullscreen: editingDraft.is_fullscreen,
      is_visible: editingDraft.is_visible,
      sort_order: editingDraft.sort_order || 0,
      updated_at: new Date().toISOString(),
    };

    setSaving(true);

    // 1. Immediately persist to localStorage for instant UI sync and offline availability
    upsertLocalVideoReview(record);
    notifyReviewsChanged();

    // 2. Persist to Supabase with resilient try/catch
    let sbSuccess = false;
    let sbErrorMessage = "";

    try {
      const payload: Record<string, any> = {
        title: record.title,
        client_name: record.client_name,
        destination: record.destination,
        video_url: record.video_url,
        youtube_id: record.youtube_id,
        thumbnail_url: record.thumbnail_url,
        description: record.description,
        rating: record.rating,
        is_fullscreen: record.is_fullscreen,
        allow_fullscreen: record.is_fullscreen,
        is_visible: record.is_visible,
        sort_order: record.sort_order,
      };

      if (editingDraft.id) {
        const { error: updateError } = await (supabase.from as any)("video_reviews")
          .update(payload)
          .eq("id", editingDraft.id);
        if (updateError) {
          sbErrorMessage = updateError.message;
        } else {
          sbSuccess = true;
        }
      } else {
        payload.id = record.id;
        const { error: insertError } = await (supabase.from as any)("video_reviews")
          .insert(payload);
        if (insertError) {
          sbErrorMessage = insertError.message;
        } else {
          sbSuccess = true;
        }
      }
    } catch (err: any) {
      sbErrorMessage = err?.message || "Network / Connection error";
    }

    setSaving(false);
    setIsModalOpen(false);
    setEditingDraft(null);

    if (sbSuccess) {
      toast.success(editingDraft.id ? "Review updated in database and local cache" : "New review published successfully!");
      refetch();
    } else {
      toast.info(
        editingDraft.id
          ? "Updated in local storage (Supabase offline/pending migration)"
          : "Saved to local storage and active on site (Supabase offline/notice)"
      );
    }
  };

  const handleToggleVisibility = async (review: VideoReviewRow) => {
    // 1. Update local storage immediately for zero-lag UI response
    toggleLocalVideoVisibility(review.id);
    notifyReviewsChanged();

    const nextState = !review.is_visible;
    toast.success(nextState ? `Published "${review.title}"` : `Hidden "${review.title}"`);

    // 2. Sync to Supabase in background
    try {
      await (supabase.from as any)("video_reviews")
        .update({ is_visible: nextState })
        .eq("id", review.id);
    } catch (e) {
      // Supabase offline, local already handled
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    // 1. Immediate local deletion
    deleteLocalVideoReview(id);
    notifyReviewsChanged();
    toast.success("Video review deleted successfully");

    // 2. Sync deletion to Supabase
    try {
      await (supabase.from as any)("video_reviews")
        .delete()
        .eq("id", id);
      refetch();
    } catch (e) {
      // Supabase offline, local deletion already complete
    }
  };

  const filteredVideos = videos.filter((v) => {
    const q = searchTerm.toLowerCase();
    return (
      v.title.toLowerCase().includes(q) ||
      v.client_name.toLowerCase().includes(q) ||
      v.destination.toLowerCase().includes(q) ||
      (v.description && v.description.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* ── Top Header Bar ── */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Video className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                Video Reviews Management
                <Badge className="bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-semibold">
                  {videos.length} Total
                </Badge>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Manage authentic client video testimonials for the homepage and video reviews page.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              onClick={refetch}
              variant="outline"
              size="sm"
              className="border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200"
              title="Refresh reviews"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Button
              onClick={handleOpenAdd}
              size="sm"
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl px-4 flex-1 sm:flex-none shadow-lg shadow-blue-600/20"
            >
              <Plus className="h-4 w-4 mr-1.5" /> Add Video Review
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex items-center gap-3">
          <Input
            placeholder="Search by title, client name, or destination..."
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

      {/* ── Table / Grid of Reviews ── */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        {loading && videos.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-3 text-blue-500" />
            <p className="text-sm">Loading video reviews...</p>
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Video className="h-10 w-10 mx-auto mb-3 text-slate-600" />
            <h3 className="text-base font-semibold text-slate-200">No video reviews yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchTerm
                ? "No reviews match your search query."
                : "Click 'Add Video Review' above to create and publish your first client story."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/70 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Thumbnail</th>
                  <th className="py-3.5 px-4">Title & Story Excerpt</th>
                  <th className="py-3.5 px-4">Client & Destination</th>
                  <th className="py-3.5 px-4">Rating</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredVideos.map((v) => {
                  const thumb =
                    v.thumbnail_url ||
                    (v.youtube_id
                      ? getYouTubeThumbnail(v.youtube_id, "hq")
                      : "/himalayan-sync photo/Ama Dablam Expedition 1.jpg");

                  return (
                    <tr key={v.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 w-32">
                        <div className="relative aspect-video w-24 rounded-lg overflow-hidden bg-slate-800 border border-slate-700 shadow-sm group">
                          <img
                            src={thumb}
                            alt={v.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                "/himalayan-sync photo/Ama Dablam Expedition 1.jpg";
                            }}
                          />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Play className="h-4 w-4 text-white fill-white" />
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <p className="font-semibold text-white line-clamp-1">{v.title}</p>
                        {v.description && (
                          <p className="text-xs text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                            {v.description}
                          </p>
                        )}
                        {v.youtube_id && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-red-400 font-mono mt-1">
                            YT: {v.youtube_id}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <p className="text-xs font-semibold text-slate-200">{v.client_name}</p>
                        <Badge
                          variant="outline"
                          className="border-slate-700 bg-slate-800/60 text-slate-300 text-[11px] mt-1"
                        >
                          {v.destination}
                        </Badge>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
                          <Star className="h-3.5 w-3.5 fill-amber-400" />
                          <span>{v.rating} / 5</span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={v.is_visible}
                            onCheckedChange={() => handleToggleVisibility(v)}
                            title={v.is_visible ? "Published (Click to hide)" : "Draft (Click to publish)"}
                          />
                          <span
                            className={`text-xs font-medium ${
                              v.is_visible ? "text-emerald-400" : "text-slate-500"
                            }`}
                          >
                            {v.is_visible ? "Published" : "Draft"}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenEdit(v)}
                          className="text-slate-300 hover:text-white hover:bg-slate-800 h-8 w-8 p-0"
                          title="Edit review"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(v.id, v.title)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 w-8 p-0"
                          title="Delete review"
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
      {isModalOpen && editingDraft && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <Video className="h-5 w-5 text-blue-500" />
                <h2 className="text-lg font-bold text-white">
                  {editingDraft.id ? "Edit Video Review" : "Add New Video Review"}
                </h2>
              </div>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingDraft(null);
                }}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* 1. Video Title */}
              <div>
                <Label htmlFor={`${formId}-title`} className="text-xs font-semibold text-slate-300">
                  Video Title *
                </Label>
                <Input
                  id={`${formId}-title`}
                  value={editingDraft.title}
                  onChange={(e) => setEditingDraft({ ...editingDraft, title: e.target.value })}
                  placeholder='e.g., "Everest Base Camp Helicopter Return Review"'
                  className="mt-1 bg-slate-950 border-slate-700 text-white"
                  required
                />
              </div>

              {/* 2 & 3. Client Name & Destination / Region */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor={`${formId}-client`} className="text-xs font-semibold text-slate-300">
                    Client Name *
                  </Label>
                  <Input
                    id={`${formId}-client`}
                    value={editingDraft.client_name}
                    onChange={(e) => setEditingDraft({ ...editingDraft, client_name: e.target.value })}
                    placeholder='e.g., "Sarah & David Miller"'
                    className="mt-1 bg-slate-950 border-slate-700 text-white"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor={`${formId}-destination`} className="text-xs font-semibold text-slate-300">
                    Destination / Region *
                  </Label>
                  <Input
                    id={`${formId}-destination`}
                    value={editingDraft.destination}
                    onChange={(e) => setEditingDraft({ ...editingDraft, destination: e.target.value })}
                    placeholder='e.g., "Everest Region, Nepal"'
                    className="mt-1 bg-slate-950 border-slate-700 text-white"
                    required
                  />
                </div>
              </div>

              {/* 4. YouTube URL & Auto-Extraction */}
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor={`${formId}-url`} className="text-xs font-semibold text-slate-300">
                    YouTube URL *
                  </Label>
                  {editingDraft.youtube_id && (
                    <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-mono">
                      <CheckCircle2 className="h-3.5 w-3.5" /> ID: {editingDraft.youtube_id}
                    </span>
                  )}
                </div>
                <Input
                  id={`${formId}-url`}
                  value={editingDraft.video_url}
                  onChange={(e) => handleVideoUrlChange(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=twCDuK8hB3g or https://youtu.be/twCDuK8hB3g"
                  className="mt-1 bg-slate-950 border-slate-700 text-white font-mono text-xs"
                  required
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Pasting any YouTube link auto-extracts the 11-char ID, generates thumbnail, and activates the live preview.
                </p>
              </div>

              {/* Live Preview Box */}
              {editingDraft.youtube_id && (
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Live Video Player Preview:
                  </p>
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-slate-800 relative">
                    <iframe
                      src={getYouTubeEmbedUrl(editingDraft.youtube_id, editingDraft.is_fullscreen, false)}
                      title="Preview"
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen={editingDraft.is_fullscreen}
                    />
                  </div>
                </div>
              )}

              {/* 5. Rating (1-5 stars selector) */}
              <div>
                <Label htmlFor={`${formId}-rating`} className="text-xs font-semibold text-slate-300">
                  Rating (1–5 Stars)
                </Label>
                <div className="flex items-center gap-2 mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setEditingDraft({ ...editingDraft, rating: star })}
                      className="p-1 text-slate-600 hover:text-amber-400 transition-colors"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= editingDraft.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-600"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs text-slate-400 font-semibold ml-2">
                    {editingDraft.rating} / 5 Stars
                  </span>
                </div>
              </div>

              {/* 6. Review Narrative / Story Excerpt */}
              <div>
                <Label htmlFor={`${formId}-desc`} className="text-xs font-semibold text-slate-300">
                  Review Narrative / Story Excerpt *
                </Label>
                <Textarea
                  id={`${formId}-desc`}
                  rows={3}
                  value={editingDraft.description}
                  onChange={(e) => setEditingDraft({ ...editingDraft, description: e.target.value })}
                  placeholder='e.g., "An unforgettable 12-day journey to Everest Base Camp with a thrilling helicopter return flight over the Khumbu Glacier."'
                  className="mt-1 bg-slate-950 border-slate-700 text-white text-sm"
                  required
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  This narrative excerpt is rendered directly on the public video review card and inside the lightbox.
                </p>
              </div>

              {/* 7. Toggles: is_visible and is_fullscreen */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-sm font-semibold text-white block">Published Status</span>
                    <span className="text-xs text-slate-400">Display on public website</span>
                  </div>
                  <Switch
                    checked={editingDraft.is_visible}
                    onCheckedChange={(checked) =>
                      setEditingDraft({ ...editingDraft, is_visible: checked })
                    }
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-sm font-semibold text-white block">Fullscreen Modal</span>
                    <span className="text-xs text-slate-400">Enable full-screen playback</span>
                  </div>
                  <Switch
                    checked={editingDraft.is_fullscreen}
                    onCheckedChange={(checked) =>
                      setEditingDraft({ ...editingDraft, is_fullscreen: checked })
                    }
                  />
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingDraft(null);
                  }}
                  className="border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-5"
                >
                  {saving ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin mr-2" /> Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" /> Save Review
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

export default ManageVideoReviews;
