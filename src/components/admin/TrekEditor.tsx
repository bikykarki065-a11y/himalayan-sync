import { useState, useEffect } from "react";
import {
  Image as ImageIcon, Plus, Trash2, ArrowUp, ArrowDown, UploadCloud,
  Loader2, Save, RefreshCw, Sparkles, MapPin, Mountain, Clock,
  ChevronDown, ChevronUp, Layers, CheckCircle2, AlertCircle, Eye,
  Copy, Check, BookOpen, FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  GalleryPhotoItem,
  DaySummaryItem,
  DetailedItineraryItem,
  getLocalTrekData,
  saveTrekData,
  fetchTrekData
} from "@/lib/trekManagerStorage";
import FileDropzone from "@/components/admin/FileDropzone";

interface TrekEditorProps {
  slug: string;
  trekTitle: string;
  initialGallery?: GalleryPhotoItem[];
  initialDaySummaries?: DaySummaryItem[];
  initialItinerary?: DetailedItineraryItem[];
  onSaveSuccess?: () => void;
}

const PRESET_GALLERY_IMAGES = [
  { url: "/himalayan-sync photo/Ama Dablam Expedition 1.jpg", caption: "Ama Dablam Sunrise Basecamp" },
  { url: "/himalayan-sync photo/Annapurna Circuit Trek 1.jpg", caption: "Thorong La Pass at 5,416m" },
  { url: "https://images.unsplash.com/photo-1486911278844-a81c5267e227?auto=format&fit=crop&w=1920&q=80", caption: "Khumbu Valley & Mount Everest" },
  { url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=80", caption: "Annapurna Sanctuary Ridge" },
  { url: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=80", caption: "High Alpine Snow Pass Crossing" },
];

export const TrekEditor = ({
  slug,
  trekTitle,
  initialGallery = [],
  initialDaySummaries = [],
  initialItinerary = [],
  onSaveSuccess,
}: TrekEditorProps) => {
  const [overviewText, setOverviewText] = useState<string>("");
  const [gallery, setGallery] = useState<GalleryPhotoItem[]>(initialGallery);
  const [daySummaries, setDaySummaries] = useState<DaySummaryItem[]>(initialDaySummaries);
  const [itinerary, setItinerary] = useState<DetailedItineraryItem[]>(initialItinerary);
  const [activeTab, setActiveTab] = useState<"overview" | "gallery" | "itinerary" | "summary">("overview");
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [expandedDayIndex, setExpandedDayIndex] = useState<Record<number, boolean>>({ 0: true });

  // Load existing data for this slug
  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      setLoadingData(true);
      const existing = await fetchTrekData(slug);
      if (cancelled) return;

      if (existing) {
        if (existing.overview_text) {
          setOverviewText(existing.overview_text);
        }

        if (existing.gallery && existing.gallery.length > 0) {
          setGallery(existing.gallery);
        } else if (initialGallery.length > 0) {
          setGallery(initialGallery);
        }

        if (existing.daySummaries && existing.daySummaries.length > 0) {
          setDaySummaries(existing.daySummaries);
        } else if (initialDaySummaries.length > 0) {
          setDaySummaries(initialDaySummaries);
        }

        if (existing.itinerary && existing.itinerary.length > 0) {
          setItinerary(existing.itinerary);
        } else if (initialItinerary.length > 0) {
          setItinerary(initialItinerary);
        }
      }
      setLoadingData(false);
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  // ═════════════════════════ 1. PHOTO GALLERY HANDLERS ═════════════════════════

  const handleAddPhoto = () => {
    setGallery((prev) => [
      ...prev,
      { url: "", caption: `${trekTitle} — Trail View ${prev.length + 1}` },
    ]);
  };

  const handleRemovePhoto = (index: number) => {
    setGallery((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMovePhoto = (fromIndex: number, direction: "up" | "down") => {
    const toIndex = direction === "up" ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= gallery.length) return;

    setGallery((prev) => {
      const next = [...prev];
      const item = next[fromIndex];
      next[fromIndex] = next[toIndex];
      next[toIndex] = item;
      return next;
    });
  };

  const handleUpdatePhoto = (index: number, field: keyof GalleryPhotoItem, value: string) => {
    setGallery((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleAddPreset = (preset: { url: string; caption: string }) => {
    setGallery((prev) => [...prev, { url: preset.url, caption: `${trekTitle} — ${preset.caption}` }]);
  };

  // ═════════════════════════ 2. DUAL ITINERARY HANDLERS ═════════════════════════

  // A. Day Summary
  const handleAddDaySummary = () => {
    const nextDay = daySummaries.length + 1;
    setDaySummaries((prev) => [
      ...prev,
      { day: nextDay, title: `Trek Waypoint ${nextDay}`, altitude: "" },
    ]);
  };

  const handleRemoveDaySummary = (index: number) => {
    setDaySummaries((prev) => {
      const next = prev.filter((_, i) => i !== index);
      // Renumber days
      return next.map((d, i) => ({ ...d, day: i + 1 }));
    });
  };

  const handleMoveDaySummary = (fromIndex: number, direction: "up" | "down") => {
    const toIndex = direction === "up" ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= daySummaries.length) return;

    setDaySummaries((prev) => {
      const next = [...prev];
      const item = next[fromIndex];
      next[fromIndex] = next[toIndex];
      next[toIndex] = item;
      return next.map((d, i) => ({ ...d, day: i + 1 }));
    });
  };

  const handleUpdateDaySummary = (index: number, field: keyof DaySummaryItem, value: any) => {
    setDaySummaries((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  // Auto-sync Day Summary from Detailed Itinerary
  const handleSyncSummaryFromDetailed = () => {
    if (itinerary.length === 0) {
      toast.error("Please add days to the Detailed Itinerary first");
      return;
    }
    const synced: DaySummaryItem[] = itinerary.map((d, i) => ({
      day: d.day || i + 1,
      title: d.title || `Day ${i + 1}`,
      altitude: d.altitude || "",
    }));
    setDaySummaries(synced);
    toast.success(`Synced ${synced.length} day summaries from Detailed Itinerary!`);
  };

  // B. Detailed Day-by-Day Route
  const handleAddDetailedDay = () => {
    const nextDay = itinerary.length + 1;
    setItinerary((prev) => [
      ...prev,
      {
        day: nextDay,
        title: `Trek Section to Waypoint ${nextDay}`,
        altitude: "",
        duration: "5–6 hours",
        distance: "10 km",
        description: `Detailed trail narrative and route conditions for Day ${nextDay}.`,
      },
    ]);
    setExpandedDayIndex((prev) => ({ ...prev, [itinerary.length]: true }));
  };

  const handleRemoveDetailedDay = (index: number) => {
    setItinerary((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.map((d, i) => ({ ...d, day: i + 1 }));
    });
  };

  const handleMoveDetailedDay = (fromIndex: number, direction: "up" | "down") => {
    const toIndex = direction === "up" ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= itinerary.length) return;

    setItinerary((prev) => {
      const next = [...prev];
      const item = next[fromIndex];
      next[fromIndex] = next[toIndex];
      next[toIndex] = item;
      return next.map((d, i) => ({ ...d, day: i + 1 }));
    });
  };

  const handleUpdateDetailedDay = (index: number, field: keyof DetailedItineraryItem, value: any) => {
    setItinerary((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const toggleDayAccordion = (index: number) => {
    setExpandedDayIndex((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const expandAllDays = () => {
    const all: Record<number, boolean> = {};
    itinerary.forEach((_, i) => { all[i] = true; });
    setExpandedDayIndex(all);
  };

  const collapseAllDays = () => {
    setExpandedDayIndex({});
  };

  // ═════════════════════════ 3. SAVE ALL ═════════════════════════

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const res = await saveTrekData(slug, {
        overview_text: overviewText,
        gallery,
        daySummaries,
        itinerary,
      });

      if (res.success) {
        toast.success(`Successfully saved photo gallery & dual itinerary for "${trekTitle}"!`);
        if (onSaveSuccess) onSaveSuccess();
      } else {
        toast.error(res.error || "Failed to save trek details");
      }
    } catch (err: any) {
      toast.error(err?.message || "Error saving trek configuration");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Switcher Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="text-blue-400">{trekTitle}</span>
            <Badge variant="outline" className="text-slate-400 border-slate-700 text-xs font-mono">
              /treks/{slug}
            </Badge>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure the 5-photo grid, lightbox gallery, route glance, and word-for-word day-by-day route.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-xs px-5 shadow-lg shadow-blue-600/20"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-1.5" /> Save All Changes
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3 flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "overview"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Trek Overview Narrative
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("gallery")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "gallery"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800"
          }`}
        >
          <ImageIcon className="h-4 w-4" />
          Photo Gallery ({gallery.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("summary")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "summary"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800"
          }`}
        >
          <MapPin className="h-4 w-4" />
          Day Summary ({daySummaries.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("itinerary")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "itinerary"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "bg-slate-900/60 text-slate-400 hover:text-white hover:bg-slate-800"
          }`}
        >
          <Layers className="h-4 w-4" />
          Detailed Day-by-Day ({itinerary.length})
        </button>
      </div>

      {/* ═════════════════════════ TAB 1: PHOTO GALLERY REPEATER ═════════════════════════ */}
      {activeTab === "gallery" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-blue-400" />
                Photo Gallery Repeater
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Slot 1 powers the large feature image. Slots 2–5 power the 2×2 grid. All photos appear in the Fullscreen Lightbox Modal.
              </p>
            </div>

            <Button
              type="button"
              onClick={handleAddPhoto}
              size="sm"
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl"
            >
              <Plus className="h-4 w-4 mr-1.5" /> Add Photo Slot
            </Button>
          </div>

          {/* Quick presets */}
          <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl flex items-center gap-2 overflow-x-auto text-xs text-slate-400">
            <span className="text-[11px] font-bold text-slate-300 uppercase shrink-0">
              Quick Presets:
            </span>
            {PRESET_GALLERY_IMAGES.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleAddPreset(preset)}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 hover:border-blue-500 text-slate-300 text-[11px] hover:text-white transition-colors"
              >
                + {preset.caption}
              </button>
            ))}
          </div>

          {/* Photo slots list */}
          {gallery.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
              <ImageIcon className="h-10 w-10 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-300">No photos in the gallery repeater</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Click "Add Photo Slot" or choose a quick preset to populate the 5-photo grid and fullscreen lightbox.
              </p>
              <Button
                type="button"
                onClick={handleAddPhoto}
                size="sm"
                className="mt-4 bg-blue-600 text-white text-xs font-semibold"
              >
                <Plus className="h-4 w-4 mr-1" /> Add First Photo
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {gallery.map((photo, index) => {
                const slotLabel =
                  index === 0
                    ? "Slot 1: Main Hero (Large Left)"
                    : index < 5
                    ? `Slot ${index + 1}: Top Grid ${index}`
                    : `Slot ${index + 1}: Lightbox Gallery`;

                const slotBadgeColor =
                  index === 0
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                    : index < 5
                    ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                    : "bg-slate-800 text-slate-400 border-slate-700";

                return (
                  <div
                    key={index}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-slate-800 text-white font-bold text-xs flex items-center justify-center">
                          {index + 1}
                        </span>
                        <Badge variant="outline" className={`text-[11px] font-semibold ${slotBadgeColor}`}>
                          {slotLabel}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={index === 0}
                          onClick={() => handleMovePhoto(index, "up")}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-white"
                          title="Move up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={index === gallery.length - 1}
                          onClick={() => handleMovePhoto(index, "down")}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-white"
                          title="Move down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemovePhoto(index)}
                          className="h-7 w-7 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10 ml-2"
                          title="Delete photo"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-[140px_1fr] gap-4 items-start">
                      {/* Thumbnail Preview / Dropzone */}
                      <div className="relative aspect-video md:aspect-[4/3] rounded-lg overflow-hidden bg-slate-900 border border-slate-800">
                        {photo.url ? (
                          <img
                            src={photo.url}
                            alt={photo.caption || "Preview"}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                "/himalayan-sync photo/Ama Dablam Expedition 1.jpg";
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-[10px] text-slate-500 p-2 text-center">
                            <UploadCloud className="h-5 w-5 mb-1 text-slate-600" />
                            Upload or paste URL
                          </div>
                        )}
                      </div>

                      {/* URL & Caption inputs */}
                      <div className="space-y-2">
                        <div>
                          <Label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Photo URL or File Upload
                          </Label>
                          <div className="flex gap-2 mt-1">
                            <Input
                              value={photo.url}
                              onChange={(e) => handleUpdatePhoto(index, "url", e.target.value)}
                              placeholder="https://... or /himalayan-sync photo/{Title} 1.jpg"
                              className="bg-slate-900 border-slate-700 text-white text-xs font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <Label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                            Title / Caption (Shown on Lightbox &amp; Search)
                          </Label>
                          <Input
                            value={photo.caption}
                            onChange={(e) => handleUpdatePhoto(index, "caption", e.target.value)}
                            placeholder="e.g. Khumbu Icefall Crossing at Sunrise"
                            className="bg-slate-900 border-slate-700 text-white text-xs mt-1"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═════════════════════════ TAB 2: DAY SUMMARY (ROUTE GLANCE) ═════════════════════════ */}
      {activeTab === "summary" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <MapPin className="h-5 w-5 text-blue-400" />
                Day Summary (Short Overview / Route Glance)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Powers Section 8 on the trek detail page. Displays day numbers, titles, and altitude tags.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSyncSummaryFromDetailed}
                className="border-blue-500/40 text-blue-300 hover:bg-blue-500/10 text-xs"
                title="Populate summaries from detailed itinerary"
              >
                <Sparkles className="h-3.5 w-3.5 mr-1 text-blue-400" /> Sync from Detailed
              </Button>
              <Button
                type="button"
                onClick={handleAddDaySummary}
                size="sm"
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl"
              >
                <Plus className="h-4 w-4 mr-1.5" /> Add Overview Card
              </Button>
            </div>
          </div>

          {daySummaries.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
              <MapPin className="h-10 w-10 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-300">No day summaries created</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Add overview cards manually or click "Sync from Detailed" to pull day numbers, titles, and altitudes automatically.
              </p>
              <Button
                type="button"
                onClick={handleAddDaySummary}
                size="sm"
                className="mt-4 bg-blue-600 text-white text-xs font-semibold"
              >
                <Plus className="h-4 w-4 mr-1" /> Add Day 1 Summary
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {daySummaries.map((day, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row items-start sm:items-center gap-3"
                >
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                      {day.day}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">Day {day.day}</span>
                  </div>

                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-2 w-full">
                    <Input
                      value={day.title}
                      onChange={(e) => handleUpdateDaySummary(idx, "title", e.target.value)}
                      placeholder={`e.g. Kathmandu to Lukla & Phakding`}
                      className="bg-slate-900 border-slate-700 text-white text-xs"
                    />
                    <Input
                      value={day.altitude}
                      onChange={(e) => handleUpdateDaySummary(idx, "altitude", e.target.value)}
                      placeholder="e.g. 2,610m"
                      className="bg-slate-900 border-slate-700 text-white text-xs"
                    />
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-auto">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={idx === 0}
                      onClick={() => handleMoveDaySummary(idx, "up")}
                      className="h-7 w-7 p-0 text-slate-400 hover:text-white"
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={idx === daySummaries.length - 1}
                      onClick={() => handleMoveDaySummary(idx, "down")}
                      className="h-7 w-7 p-0 text-slate-400 hover:text-white"
                      title="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveDaySummary(idx)}
                      className="h-7 w-7 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10 ml-1"
                      title="Delete card"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═════════════════════════ TAB 3: DETAILED DAY-BY-DAY ROUTE ═════════════════════════ */}
      {activeTab === "itinerary" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="h-5 w-5 text-blue-400" />
                Detailed Day-by-Day Route Accordion Builder
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Powers Section 9 D on the trek detail page with full word-for-word route storytelling.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={expandAllDays}
                className="border-slate-700 text-slate-300 hover:bg-slate-800 text-xs"
              >
                Expand All
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={collapseAllDays}
                className="border-slate-700 text-slate-300 hover:bg-slate-800 text-xs"
              >
                Collapse All
              </Button>
              <Button
                type="button"
                onClick={handleAddDetailedDay}
                size="sm"
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl"
              >
                <Plus className="h-4 w-4 mr-1.5" /> Add Day
              </Button>
            </div>
          </div>

          {itinerary.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl">
              <Layers className="h-10 w-10 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-300">No detailed itinerary days yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Click "Add Day" to begin writing your word-for-word route breakdown with elevation gains and trail hours.
              </p>
              <Button
                type="button"
                onClick={handleAddDetailedDay}
                size="sm"
                className="mt-4 bg-blue-600 text-white text-xs font-semibold"
              >
                <Plus className="h-4 w-4 mr-1" /> Add Day 1
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {itinerary.map((day, idx) => {
                const isOpen = !!expandedDayIndex[idx];
                const dayNum = day.day || idx + 1;

                return (
                  <div
                    key={idx}
                    className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden transition-all"
                  >
                    {/* Header strip */}
                    <div className="p-3.5 bg-slate-950 flex items-center justify-between gap-3 border-b border-slate-800/80">
                      <button
                        type="button"
                        onClick={() => toggleDayAccordion(idx)}
                        className="flex items-center gap-3 text-left min-w-0 flex-1 hover:text-blue-400 transition-colors"
                      >
                        <span className="w-7 h-7 rounded-full bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                          {dayNum}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-white truncate">
                          Day {dayNum}: {day.title || "Untitled Day"}
                        </span>
                        {day.altitude && (
                          <Badge variant="outline" className="hidden sm:inline-flex text-[10px] bg-slate-900 border-slate-700 text-blue-300">
                            {day.altitude}
                          </Badge>
                        )}
                        {day.duration && (
                          <Badge variant="outline" className="hidden md:inline-flex text-[10px] bg-slate-900 border-slate-700 text-slate-400">
                            {day.duration}
                          </Badge>
                        )}
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={idx === 0}
                          onClick={() => handleMoveDetailedDay(idx, "up")}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-white"
                          title="Move day up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={idx === itinerary.length - 1}
                          onClick={() => handleMoveDetailedDay(idx, "down")}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-white"
                          title="Move day down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveDetailedDay(idx)}
                          className="h-7 w-7 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10 ml-1"
                          title="Delete day"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleDayAccordion(idx)}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-white ml-1"
                        >
                          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>

                    {/* Accordion content */}
                    {isOpen && (
                      <div className="p-4 sm:p-5 space-y-4 bg-slate-900/40">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <Label className="text-[11px] font-semibold text-slate-400 uppercase">
                              Day Title *
                            </Label>
                            <Input
                              value={day.title}
                              onChange={(e) => handleUpdateDetailedDay(idx, "title", e.target.value)}
                              placeholder="e.g. Arrival in Kathmandu & Expedition Briefing"
                              className="mt-1 bg-slate-950 border-slate-700 text-white text-xs font-semibold"
                            />
                          </div>

                          <div>
                            <Label className="text-[11px] font-semibold text-slate-400 uppercase">
                              Max Altitude Badge
                            </Label>
                            <Input
                              value={day.altitude}
                              onChange={(e) => handleUpdateDetailedDay(idx, "altitude", e.target.value)}
                              placeholder="e.g. 1,350m / 4,429ft"
                              className="mt-1 bg-slate-950 border-slate-700 text-white text-xs"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <Label className="text-[11px] font-semibold text-slate-400 uppercase">
                              Duration / Trekking Hours
                            </Label>
                            <Input
                              value={day.duration}
                              onChange={(e) => handleUpdateDetailedDay(idx, "duration", e.target.value)}
                              placeholder="e.g. 5–6 hours (or 30 mins flight)"
                              className="mt-1 bg-slate-950 border-slate-700 text-white text-xs"
                            />
                          </div>

                          <div>
                            <Label className="text-[11px] font-semibold text-slate-400 uppercase">
                              Trek Distance
                            </Label>
                            <Input
                              value={day.distance}
                              onChange={(e) => handleUpdateDetailedDay(idx, "distance", e.target.value)}
                              placeholder="e.g. 7.5 km / 4.6 miles"
                              className="mt-1 bg-slate-950 border-slate-700 text-white text-xs"
                            />
                          </div>
                        </div>

                        <div>
                          <Label className="text-[11px] font-semibold text-slate-400 uppercase">
                            Full Day Description Paragraph (Word-for-word storytelling) *
                          </Label>
                          <Textarea
                            rows={4}
                            value={day.description}
                            onChange={(e) => handleUpdateDetailedDay(idx, "description", e.target.value)}
                            placeholder="Detail trail conditions, river crossings, suspension bridges, tea house stops, and acclimatisation instructions…"
                            className="mt-1 bg-slate-950 border-slate-700 text-white text-xs leading-relaxed"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TrekEditor;
