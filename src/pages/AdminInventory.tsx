import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mountain, Plus, Search, Archive, ArchiveRestore, Trash2,
  Edit3, DollarSign, LogOut, Eye, EyeOff, ChevronDown,
  TrendingUp, Package, MapPin, Filter, Users, BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import AdminLayout from "@/components/AdminLayout";
import AdminStatusBanner from "@/components/AdminStatusBanner";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { hasLocalAdminAccess } from "@/lib/adminBypass";
import { toast } from "sonner";
import { trips as fallbackTrips } from "@/data/tripCatalog";
import FileDropzone from "@/components/admin/FileDropzone";
import TrekEditor from "@/components/admin/TrekEditor";
import { loadTripExtras, saveTripExtras, TripExtras, defaultTripExtras } from "@/lib/tripExtras";
import { getLocalTrekData, saveTrekData } from "@/lib/trekManagerStorage";

const ADVENTURE_OVERRIDES_KEY = "hs_adventure_overrides_v1";

function loadAdventureOverrides(): Record<string, any> {
  try {
    const raw = localStorage.getItem(ADVENTURE_OVERRIDES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveAdventureOverride(slugOrId: string, patch: Record<string, any>) {
  try {
    const all = loadAdventureOverrides();
    all[slugOrId] = { ...(all[slugOrId] || {}), ...patch };
    localStorage.setItem(ADVENTURE_OVERRIDES_KEY, JSON.stringify(all));
    window.dispatchEvent(new CustomEvent("hs_adventure_updated", { detail: { slug: slugOrId } }));
  } catch { /* quota */ }
}

function applyAdventureOverrides(rows: Adventure[]): Adventure[] {
  const overrides = loadAdventureOverrides();
  return rows
    .filter((r) => !overrides[r.slug]?._deleted && !overrides[r.id]?._deleted)
    .map((r) => ({ ...r, ...(overrides[r.id] || {}), ...(overrides[r.slug] || {}) }));
}

type Adventure = any;
type Destination = any;

const countryTabs = ["All", "Nepal", "Bhutan", "Tibet", "India"];
const subCategoryTabs = ["All", "Treks", "Mountain Climbing", "Peak Climbing", "Cultural Tours", "Other"];

const categories = ["All", "Classic Treks", "Luxury Treks", "Peak Climbing", "Remote Expeditions", "Cultural Tours"];

type GroupKey = "all" | "treks" | "climbing" | "tours" | "destinations";
const groupTabs: { key: GroupKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "treks", label: "Treks" },
  { key: "climbing", label: "Climbing" },
  { key: "tours", label: "Tours" },
  { key: "destinations", label: "Destinations" },
];

const groupMatches = (group: GroupKey, category: string): boolean => {
  if (group === "all") return true;
  const c = category.toLowerCase();
  if (group === "treks") return c.includes("trek") || c.includes("expedition");
  if (group === "climbing") return c.includes("climb") || c.includes("peak");
  if (group === "tours") return c.includes("tour") || c.includes("cultural");
  return false;
};

const diffBadge: Record<string, string> = {
  Easy: "bg-green-500/20 text-green-400 border-green-500/30",
  Moderate: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  Challenging: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  Strenuous: "bg-red-500/20 text-red-400 border-red-500/30",
};

const AdminInventory = () => {
  const navigate = useNavigate();
  const [adventures, setAdventures] = useState<Adventure[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [groupFilter, setGroupFilter] = useState<GroupKey>("all");
  const [countryFilter, setCountryFilter] = useState("All");
  const [subCategoryFilter, setSubCategoryFilter] = useState("All");
  const [showArchived, setShowArchived] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [accessError, setAccessError] = useState<string | null>(null);

  // Inline price edit
  const [editingPrice, setEditingPrice] = useState<string | null>(null);
  const [priceValue, setPriceValue] = useState("");

  // Delete confirm — supports adventure or destination
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: "adventure"; row: Adventure }
    | { kind: "destination"; row: Destination }
    | null
  >(null);

  // Quick edit modal
  const [editTarget, setEditTarget] = useState<Adventure | null>(null);
  const [trekEditorTarget, setTrekEditorTarget] = useState<Adventure | null>(null);
  const [editForm, setEditForm] = useState({ title: "", category: "", price_usd: "", region: "", region_tag: "", duration_days: "", difficulty: "", max_altitude: "", best_season: "", description: "", stripe_price_id: "", paypal_link: "", manual_payment_info: "", main_image: "", thumbnail_url: "" });

  // Gallery items for edit modal: images + video links
  type GalleryItem = { id?: string; image_url: string; video_url: string | null; media_type: string; caption: string | null; sort_order: number; is_featured: boolean; _new?: boolean; _deleted?: boolean; _reordered?: boolean };
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [newMediaUrl, setNewMediaUrl] = useState("");
  const [newMediaType, setNewMediaType] = useState<"image" | "video">("image");

  // Structured editor state (persisted locally per adventure id/slug)
  const [extras, setExtras] = useState<TripExtras>(defaultTripExtras());
  const [priceTiers, setPriceTiers] = useState<{ standard: string; medium: string; luxury: string }>({ standard: "", medium: "", luxury: "" });

  // Graceful fallback: map local trip catalog into Adventure-shaped rows so the
  // table stays populated when Supabase is unreachable.
  const buildFallbackAdventures = (): Adventure[] =>
    fallbackTrips.map((t, i) => ({
      id: `fallback-${t.slug}`,
      slug: t.slug,
      title: t.title,
      category: t.category === "trek" ? "Classic Treks" : t.category === "day-trip" ? "Cultural Tours" : "Classic Treks",
      price_usd: t.priceFromUSD ?? 0,
      region: t.region ?? "Nepal",
      region_tag: t.region ?? "",
      duration_days: t.days ?? 0,
      difficulty: (t.difficulty as string) ?? "Moderate",
      max_altitude: t.maxAltitude ?? "",
      best_season: t.bestSeason ?? "",
      description: t.summary ?? "",
      main_image: t.heroImage ?? null,
      is_archived: false,
      created_at: new Date(Date.now() - i * 1000).toISOString(),
      _isFallback: true,
    }) as unknown as Adventure);

  const fetchAdventures = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("adventures")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        setLoadError(error.message || "Failed to load adventures");
        if (adventures.length === 0) setAdventures(applyAdventureOverrides(buildFallbackAdventures()));
      } else if (!data || data.length === 0) {
        // DB reachable but empty — surface the local catalog so the dashboard isn't blank.
        setAdventures(applyAdventureOverrides(buildFallbackAdventures()));
        setLoadError(null);
      } else {
        setAdventures(applyAdventureOverrides(data));
        setLoadError(null);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to fetch";
      setLoadError(msg);
      if (adventures.length === 0) setAdventures(applyAdventureOverrides(buildFallbackAdventures()));
    } finally {
      setLoading(false);
    }
  };

  const fetchDestinations = async () => {
    try {
      const { data, error } = await supabase
        .from("destinations")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error) setDestinations(data || []);
    } catch {
      // Non-fatal — adventures banner already surfaces backend issues.
    }
  };

  const retryFetch = () => {
    setLoadError(null);
    fetchAdventures();
    fetchDestinations();
  };

  useEffect(() => {
    // Check auth + admin role — honour local bypass session first
    if (!hasLocalAdminAccess()) {
      supabase.auth.getSession().then(async ({ data: { session } }) => {
        if (!session) {
          navigate("/admin/login");
          return;
        }
        try {
          const { data: roles, error: roleErr } = await (supabase.from as any)("user_roles")
            .select("role")
            .eq("user_id", session.user.id);
          if (roleErr) {
            setAccessError("We couldn't verify your admin role. This usually means a network drop or expired session.");
            return;
          }
          const hasAccess = roles && roles.some((r: any) => r.role === "admin" || r.role === "moderator");
          if (!hasAccess) {
            setAccessError("Your account is signed in but doesn't have admin or moderator access.");
          }
        } catch (e) {
          setAccessError(e instanceof Error ? e.message : "Failed to verify access.");
        }
      }).catch(() => {});
    }




    fetchAdventures();
    fetchDestinations();

    // Realtime subscription
    const channel = supabase
      .channel("inventory-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "adventures" }, () => {
        fetchAdventures();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "destinations" }, () => {
        fetchDestinations();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const filtered = adventures.filter((a) => {
    if (!showArchived && a.is_archived) return false;
    if (showArchived && !a.is_archived) return false;
    if (countryFilter !== "All") {
      const c = countryFilter.toLowerCase();
      const reg = (a.region || "").toLowerCase();
      const tag = (a.region_tag || "").toLowerCase();
      const title = (a.title || "").toLowerCase();
      if (!reg.includes(c) && !tag.includes(c) && !title.includes(c)) return false;
    }

    if (subCategoryFilter !== "All") {
      const cat = (a.category || "").toLowerCase();
      const title = (a.title || "").toLowerCase();
      if (subCategoryFilter === "Treks") {
        if (!cat.includes("trek") && !title.includes("trek")) return false;
      } else if (subCategoryFilter === "Mountain Climbing") {
        if ((!cat.includes("climb") && !cat.includes("mountain") && !title.includes("climb")) || cat.includes("peak") || title.includes("peak")) return false;
      } else if (subCategoryFilter === "Peak Climbing") {
        if (!cat.includes("peak") && !title.includes("peak")) return false;
      } else if (subCategoryFilter === "Cultural Tours") {
        if (!cat.includes("tour") && !cat.includes("cultural") && !title.includes("tour")) return false;
      } else if (subCategoryFilter === "Other") {
        const isTrek = cat.includes("trek") || title.includes("trek");
        const isClimb = cat.includes("climb") || cat.includes("mountain") || title.includes("climb");
        const isTour = cat.includes("tour") || cat.includes("cultural") || title.includes("tour");
        if (isTrek || isClimb || isTour) return false;
      }
    }

    if (!groupMatches(groupFilter, a.category)) return false;
    if (catFilter !== "All" && a.category !== catFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return a.title.toLowerCase().includes(q) || a.region.toLowerCase().includes(q) || a.slug.includes(q);
    }
    return true;
  });

  const filteredDestinations = destinations.filter((d) => {
    if (showArchived) return false; // destinations have no archive flag
    if (!search) return true;
    const q = search.toLowerCase();
    return d.name.toLowerCase().includes(q) || (d.region_tag || "").toLowerCase().includes(q) || (d.slug || "").includes(q);
  });

  const showDestinations = groupFilter === "all" || groupFilter === "destinations";
  const showAdventures = groupFilter !== "destinations";

  const stats = {
    total: adventures.filter((a) => !a.is_archived).length,
    archived: adventures.filter((a) => a.is_archived).length,
    categories: [...new Set(adventures.map((a) => a.category))].length,
    avgPrice: Math.round(adventures.filter((a) => !a.is_archived).reduce((s, a) => s + Number(a.price_usd), 0) / (adventures.filter((a) => !a.is_archived).length || 1)),
  };

  // Inline price save
  const savePrice = async (id: string) => {
    const val = parseFloat(priceValue);
    if (isNaN(val) || val <= 0) { toast.error("Invalid price"); return; }
    const advTarget = adventures.find((a) => a.id === id);
    setAdventures((prev) => prev.map((a) => (a.id === id ? { ...a, price_usd: val } : a)));
    saveAdventureOverride(advTarget?.slug || id, { price_usd: val });
    if (String(id).startsWith("fallback-")) {
      toast.success("Price updated locally (offline catalog)");
      setEditingPrice(null);
      return;
    }
    try {
      const { error } = await supabase.from("adventures").update({ price_usd: val }).eq("id", id);
      if (error) toast.warning("Updated locally (Supabase offline: " + error.message + ")");
      else toast.success("Price updated!");
    } catch {
      toast.warning("Price updated locally (Supabase offline)");
    }
    setEditingPrice(null);
  };

  // Archive toggle
  const toggleArchive = async (adv: Adventure) => {
    const nextArchived = !adv.is_archived;
    setAdventures((prev) => prev.map((a) => (a.id === adv.id ? { ...a, is_archived: nextArchived } : a)));
    saveAdventureOverride(adv.slug || adv.id, { is_archived: nextArchived });
    if (String(adv.id).startsWith("fallback-")) {
      toast.success(adv.is_archived ? "Restored locally!" : "Archived locally!");
      return;
    }
    try {
      const { error } = await supabase.from("adventures").update({ is_archived: nextArchived }).eq("id", adv.id);
      if (error) toast.warning("Updated locally (Supabase offline: " + error.message + ")");
      else toast.success(adv.is_archived ? "Adventure restored!" : "Adventure archived!");
    } catch {
      toast.warning("Updated locally (Supabase offline)");
    }
  };

  // Delete (handles adventures and destinations)
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "adventure") {
      const id = deleteTarget.row.id;
      saveAdventureOverride(deleteTarget.row.slug || id, { _deleted: true });
      setAdventures((prev) => prev.filter((a) => a.id !== id));
      if (!String(id).startsWith("fallback-")) {
        try {
          const { error } = await supabase.from("adventures").delete().eq("id", id);
          if (error) toast.warning("Removed locally (Supabase offline: " + error.message + ")");
          else toast.success("Adventure deleted permanently.");
        } catch {
          toast.warning("Removed locally (Supabase offline)");
        }
      } else {
        toast.success("Removed from local view.");
      }
    } else {
      const id = deleteTarget.row.id;
      setDestinations((prev) => prev.filter((d) => d.id !== id));
      try {
        const { error } = await supabase.from("destinations").delete().eq("id", id);
        if (error) toast.warning("Removed locally (Supabase offline: " + error.message + ")");
        else toast.success("Destination deleted permanently.");
      } catch {
        toast.warning("Removed locally (Supabase offline)");
      }
    }
    setDeleteTarget(null);
  };

  // Quick edit
  const openEdit = async (adv: Adventure) => {
    setEditTarget(adv);
    setEditForm({
      title: adv.title,
      category: adv.category,
      price_usd: String(adv.price_usd),
      region: adv.region,
      region_tag: adv.region_tag,
      duration_days: String(adv.duration_days),
      difficulty: adv.difficulty,
      max_altitude: adv.max_altitude,
      best_season: adv.best_season,
      description: adv.description,
      stripe_price_id: (adv as any).stripe_price_id || "",
      paypal_link: (adv as any).paypal_link || "",
      manual_payment_info: (adv as any).manual_payment_info || "",
      main_image: adv.main_image || "",
      thumbnail_url: (adv as any).thumbnail_url || adv.main_image || "",
    });
    setNewMediaUrl("");
    setNewMediaType("image");
    if (String(adv.id).startsWith("fallback-")) {
      setGallery([]);
    } else {
      try {
        const { data } = await supabase
          .from("adventure_gallery")
          .select("*")
          .eq("adventure_id", adv.id)
          .order("sort_order", { ascending: true });
        setGallery((data || []).map((g) => ({
          id: g.id,
          image_url: g.image_url,
          video_url: g.video_url,
          media_type: g.media_type,
          caption: g.caption,
          sort_order: g.sort_order,
          is_featured: g.is_featured,
        })));
      } catch {
        setGallery([]);
      }
    }

    const ex = loadTripExtras(adv.id || adv.slug);
    // Seed the gallery slots from the DB columns when nothing is stored locally
    const dbGallery: string[] = (Array.isArray((adv as any)?.gallery_urls)
      ? (adv as any).gallery_urls
      : Array.isArray((adv as any)?.gallery_images)
        ? (adv as any).gallery_images
        : []
    ).filter((u: unknown) => typeof u === "string" && u);
    const localHero = (ex.heroImages || []).filter((u) => !!u);
    setExtras(localHero.length ? ex : { ...ex, heroImages: [...dbGallery, "", "", "", "", ""].slice(0, 5) });
    const tiersRaw = localStorage.getItem(`tripPriceTiers:${adv.id || adv.slug}`);
    if (tiersRaw) {
      try { setPriceTiers(JSON.parse(tiersRaw)); } catch { setPriceTiers({ standard: String(adv.price_usd ?? ""), medium: "", luxury: "" }); }
    } else {
      setPriceTiers({ standard: String(adv.price_usd ?? ""), medium: "", luxury: "" });
    }
  };


  const addGalleryItem = () => {
    const url = newMediaUrl.trim();
    if (!url) { toast.error("Enter a URL"); return; }
    setGallery((prev) => [...prev, {
      image_url: newMediaType === "image" ? url : "",
      video_url: newMediaType === "video" ? url : null,
      media_type: newMediaType,
      caption: null,
      sort_order: prev.length,
      is_featured: false,
      _new: true,
    }]);
    setNewMediaUrl("");
  };

  const removeGalleryItem = (idx: number) => {
    setGallery((prev) => prev.map((g, i) => i === idx ? { ...g, _deleted: true } : g));
  };

  // Drag & drop reorder (visible items only)
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const handleDragStart = (idx: number) => setDragIdx(idx);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) { setDragIdx(null); return; }
    setGallery((prev) => {
      const visible = prev.filter((g) => !g._deleted);
      const deleted = prev.filter((g) => g._deleted);
      const [moved] = visible.splice(dragIdx, 1);
      visible.splice(targetIdx, 0, moved);
      return [...visible.map((g, i) => ({ ...g, sort_order: i, _reordered: !g._new })), ...deleted];
    });
    setDragIdx(null);
  };

  const ytThumb = (url: string | null): string | null => {
    if (!url) return null;
    const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]+)/);
    return m ? `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg` : null;
  };

  const saveEdit = async () => {
    if (!editTarget) return;
    const heroList = (extras.heroImages || []).filter((u) => !!u && u.trim().length > 0);
    const basePayload: Record<string, unknown> = {
      id: editTarget.id,
      title: editForm.title,
      slug: editTarget.slug,
      category: editForm.category,
      price_usd: parseFloat(editForm.price_usd),
      region: editForm.region,
      region_tag: editForm.region_tag,
      duration_days: parseInt(editForm.duration_days),
      difficulty: editForm.difficulty,
      max_altitude: editForm.max_altitude,
      best_season: editForm.best_season,
      description: editForm.description,
      main_image: editForm.thumbnail_url || editForm.main_image || heroList[0] || null,
      stripe_price_id: editForm.stripe_price_id,
      paypal_link: editForm.paypal_link,
      manual_payment_info: editForm.manual_payment_info,
    };
    // Save the card cover (thumbnail_url) and the detail-page mosaic (gallery_urls)
    // as separate columns. Progressively drop optional columns if the schema
    // doesn't have them yet.
    const optional: Record<string, unknown> = {
      thumbnail_url: editForm.thumbnail_url || null,
      gallery_urls: heroList,
      gallery_images: heroList,
    };
    // Always persist local extras, price tiers, adventure overrides, and trekManagerStorage first so offline edits never fail
    try {
      saveAdventureOverride(editTarget.slug || editTarget.id, { ...basePayload, ...optional });
      saveTripExtras(editTarget.id || editTarget.slug, extras);
      saveTripExtras(editTarget.slug, extras);
      localStorage.setItem(`tripPriceTiers:${editTarget.id || editTarget.slug}`, JSON.stringify(priceTiers));
      localStorage.setItem(`tripPriceTiers:${editTarget.slug}`, JSON.stringify(priceTiers));

      // Sync Quick Edit heroImages & itinerary to trekManagerStorage so TrekDetail renders them immediately
      if (editTarget.slug) {
        const existingCustom = getLocalTrekData(editTarget.slug);
        const syncedGallery =
          heroList.length > 0
            ? heroList.map((url, idx) => ({
                url,
                caption: existingCustom?.gallery?.[idx]?.caption || `${editForm.title} — Photo ${idx + 1}`,
              }))
            : existingCustom?.gallery || [];
        const syncedItinerary =
          extras.itinerary.length > 0
            ? extras.itinerary.map((d, idx) => ({
                day: d.day || idx + 1,
                title: d.title || `Day ${d.day || idx + 1}`,
                altitude: existingCustom?.itinerary?.[idx]?.altitude || "",
                duration: existingCustom?.itinerary?.[idx]?.duration || "",
                distance: d.distance || existingCustom?.itinerary?.[idx]?.distance || "",
                description: d.detail || "",
              }))
            : existingCustom?.itinerary || [];
        const syncedDaySummaries =
          existingCustom?.daySummaries && existingCustom.daySummaries.length > 0
            ? existingCustom.daySummaries
            : syncedItinerary.map((d) => ({ day: d.day, title: d.title, altitude: d.altitude || "" }));

        void saveTrekData(editTarget.slug, {
          overview_text: existingCustom?.overview_text || "",
          gallery: syncedGallery,
          daySummaries: syncedDaySummaries,
          itinerary: syncedItinerary,
        });
      }
    } catch { /* quota — non-fatal */ }

    setAdventures((prev) =>
      prev.map((a) => (a.id === editTarget.id ? { ...a, ...basePayload, ...optional } : a))
    );

    if (String(editTarget.id).startsWith("fallback-")) {
      toast.success("Adventure saved locally (offline catalog)");
      setEditTarget(null);
      return;
    }

    let error: { message?: string } | null = null;
    try {
      let attempt = { ...basePayload, ...optional };
      for (let i = 0; i < 4; i++) {
        const res = await supabase.from("adventures").upsert(attempt as any);
        error = res.error;
        if (!error) break;
        const missing = Object.keys(optional).find(
          (k) => k in attempt && new RegExp(k, "i").test(error?.message || "")
        );
        if (!missing) break;
        const next = { ...attempt };
        delete (next as any)[missing];
        attempt = next;
      }

      if (!error) {
        const toDelete = gallery.filter((g) => g._deleted && g.id).map((g) => g.id!);
        const toInsert = gallery.filter((g) => g._new && !g._deleted).map((g) => ({
          adventure_id: editTarget.id,
          image_url: g.image_url || g.video_url || "",
          video_url: g.video_url,
          media_type: g.media_type,
          caption: g.caption,
          sort_order: g.sort_order,
          is_featured: g.is_featured,
        }));
        const toReorder = gallery.filter((g) => g._reordered && g.id && !g._deleted && !g._new);
        if (toDelete.length > 0) {
          await supabase.from("adventure_gallery").delete().in("id", toDelete);
        }
        if (toInsert.length > 0) {
          await supabase.from("adventure_gallery").insert(toInsert);
        }
        for (const g of toReorder) {
          await supabase.from("adventure_gallery").update({ sort_order: g.sort_order }).eq("id", g.id!);
        }
      }
    } catch (e) {
      error = { message: e instanceof Error ? e.message : "Network error" };
    }

    if (error) {
      toast.warning("Saved locally (Supabase offline: " + error.message + ")");
    } else {
      toast.success("Adventure updated!");
    }
    setEditTarget(null);
  };

  return (
    <AdminLayout
      title="Adventure Inventory"
      icon={<Package className="h-5 w-5 text-accent" />}
      actions={
        <Link to="/admin/add-trip">
          <Button className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl gap-2">
            <Plus className="h-4 w-4" /> Add Adventure
          </Button>
        </Link>
      }
    >
      <div className="max-w-7xl mx-auto px-6 py-8">
        {accessError && (
          <AdminStatusBanner
            variant="access"
            title="Access verification issue"
            message={accessError}
            onRetry={retryFetch}
          />
        )}
        {loadError && !accessError && (
          <AdminStatusBanner
            variant="error"
            title="We couldn't load adventures"
            message={`${loadError}. Showing the last cached view — your edits will resume once the connection returns.`}
            onRetry={retryFetch}
          />
        )}
        {loading && !loadError && !accessError && adventures.length === 0 && (
          <AdminStatusBanner
            variant="loading"
            title="Loading inventory…"
            message="Fetching adventures and destinations from your workspace."
          />
        )}
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Active Adventures", value: stats.total, icon: Package, color: "text-emerald-400" },
            { label: "Archived", value: stats.archived, icon: Archive, color: "text-gray-400" },
            { label: "Categories", value: stats.categories, icon: Filter, color: "text-blue-400" },
            { label: "Avg Price", value: `$${stats.avgPrice}`, icon: TrendingUp, color: "text-accent" },
          ].map((s) => (
            <div key={s.label} className="bg-[#111118] border border-white/5 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <s.icon className={`h-4 w-4 ${s.color}`} />
                <span className="text-xs text-gray-500 uppercase tracking-wider">{s.label}</span>
              </div>
              <p className="text-2xl font-bold">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Country & Category Tabs */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Country:</span>
            <div className="flex flex-wrap gap-2 bg-[#111118] border border-white/5 rounded-2xl p-1.5">
              {countryTabs.map((c) => (
                <button
                  key={c}
                  onClick={() => setCountryFilter(c)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                    countryFilter === c
                      ? "bg-accent text-accent-foreground shadow"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {c === "All" ? "All Countries" : c}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Category:</span>
            <div className="flex flex-wrap gap-1.5">
              {subCategoryTabs.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSubCategoryFilter(cat)}
                  className={`px-3 py-1 text-xs font-medium rounded-lg border transition-all ${
                    subCategoryFilter === cat
                      ? "bg-white/15 text-white border-white/30"
                      : "bg-[#111118] text-gray-400 border-white/5 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Group Tabs */}
        <div className="flex flex-wrap gap-2 mb-4 bg-[#111118] border border-white/5 rounded-2xl p-1.5 w-fit">
          {groupTabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setGroupFilter(t.key)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                groupFilter === t.key
                  ? "bg-accent text-accent-foreground shadow"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search inventory..."
              className="pl-10 bg-[#111118] border-white/10 text-white placeholder:text-gray-600 rounded-xl"
            />
          </div>
          {groupFilter !== "destinations" && (
            <Select value={catFilter} onValueChange={setCatFilter}>
              <SelectTrigger className="w-48 bg-[#111118] border-white/10 text-white rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#1a1a24] border-white/10 text-white">
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {groupFilter !== "destinations" && (
            <Button
              variant="outline"
              onClick={() => setShowArchived(!showArchived)}
              className={`rounded-xl border-white/10 gap-2 ${showArchived ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/30" : "text-gray-400 hover:text-white bg-transparent"}`}
            >
              {showArchived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
              {showArchived ? "Showing Archived" : "View Archived"}
            </Button>
          )}
        </div>

        {/* Table */}
        <div className="bg-[#111118] border border-white/5 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="text-left p-4">Adventure</th>
                  <th className="text-left p-4 hidden md:table-cell">Category</th>
                  <th className="text-left p-4 hidden lg:table-cell">Region</th>
                  <th className="text-left p-4 hidden md:table-cell">Difficulty</th>
                  <th className="text-left p-4">Price</th>
                  <th className="text-left p-4 hidden lg:table-cell">Days</th>
                  <th className="text-right p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-20 text-gray-500">Loading...</td></tr>
                ) : (showAdventures ? filtered.length : 0) + (showDestinations ? filteredDestinations.length : 0) === 0 ? (
                  <tr><td colSpan={7} className="text-center py-20 text-gray-500">No items found</td></tr>
                ) : (
                  <AnimatePresence>
                    {showAdventures && filtered.map((adv) => (
                      <motion.tr
                        key={`adv-${adv.id}`}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className={`border-b border-white/5 hover:bg-white/[0.02] transition-colors ${adv.is_archived ? "opacity-50" : ""}`}
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            {adv.main_image ? (
                              <img src={adv.main_image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                                <Mountain className="h-4 w-4 text-gray-600" />
                              </div>
                            )}
                            <div>
                              <p className="font-medium text-white">{adv.title}</p>
                              <p className="text-xs text-gray-500">/{adv.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 hidden md:table-cell">
                          <Badge variant="outline" className="text-xs border-white/10 text-gray-300">{adv.category}</Badge>
                        </td>
                        <td className="p-4 hidden lg:table-cell text-gray-400">{adv.region_tag}</td>
                        <td className="p-4 hidden md:table-cell">
                          <Badge className={`text-xs border ${diffBadge[adv.difficulty] || ""}`}>{adv.difficulty}</Badge>
                        </td>
                        <td className="p-4">
                          {editingPrice === adv.id ? (
                            <div className="flex items-center gap-1">
                              <span className="text-gray-500">$</span>
                              <Input
                                value={priceValue}
                                onChange={(e) => setPriceValue(e.target.value)}
                                onKeyDown={(e) => { if (e.key === "Enter") savePrice(adv.id); if (e.key === "Escape") setEditingPrice(null); }}
                                className="w-20 h-7 bg-[#0a0a0f] border-accent/40 text-white text-sm px-2"
                                autoFocus
                              />
                              <Button size="sm" variant="ghost" onClick={() => savePrice(adv.id)} className="h-7 px-2 text-accent hover:text-accent/80">
                                ✓
                              </Button>
                            </div>
                          ) : (
                            <button
                              onClick={() => { setEditingPrice(adv.id); setPriceValue(String(adv.price_usd)); }}
                              className="text-white hover:text-accent transition-colors font-medium flex items-center gap-1 group"
                            >
                              ${Number(adv.price_usd).toLocaleString()}
                              <Edit3 className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                          )}
                        </td>
                        <td className="p-4 hidden lg:table-cell text-gray-400">{adv.duration_days}d</td>
                        <td className="p-4">
                          <div className="flex items-center justify-end gap-1">
                            <Button size="sm" variant="ghost" onClick={() => setTrekEditorTarget(adv)} className="h-8 px-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 gap-1 text-xs" title="Edit Overview, Photo Gallery & Dual Itinerary">
                              <BookOpen className="h-3.5 w-3.5" />
                              <span className="hidden xl:inline">Content</span>
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => openEdit(adv)} className="h-8 w-8 p-0 text-gray-400 hover:text-white hover:bg-white/5" title="Quick Edit">
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => toggleArchive(adv)} className="h-8 w-8 p-0 text-gray-400 hover:text-yellow-400 hover:bg-yellow-500/10">
                              {adv.is_archived ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setDeleteTarget({ kind: "adventure", row: adv })} className="h-8 w-8 p-0 text-gray-400 hover:text-red-400 hover:bg-red-500/10">
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}

                    {showDestinations && filteredDestinations.map((d) => (
                      <motion.tr
                        key={`dest-${d.id}`}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            {d.image_url ? (
                              <img src={d.image_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                                <MapPin className="h-4 w-4 text-gray-600" />
                              </div>
                            )}
                            <div>
                              <p className="font-medium text-white">{d.name}</p>
                              <p className="text-xs text-gray-500">/{d.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 hidden md:table-cell">
                          <Badge variant="outline" className="text-xs border-blue-500/30 text-blue-300">Destination</Badge>
                        </td>
                        <td className="p-4 hidden lg:table-cell text-gray-400">{d.region_tag}</td>
                        <td className="p-4 hidden md:table-cell text-gray-500">—</td>
                        <td className="p-4 text-gray-500">—</td>
                        <td className="p-4 hidden lg:table-cell text-gray-500">—</td>
                        <td className="p-4">
                          <div className="flex items-center justify-end gap-1">
                            <Link to="/admin/destinations">
                              <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-white hover:bg-white/5" title="Edit Destination">
                                <Edit3 className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                            <Button size="sm" variant="ghost" onClick={() => setDeleteTarget({ kind: "destination", row: d })} className="h-8 w-8 p-0 text-gray-400 hover:text-red-400 hover:bg-red-500/10">
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="bg-[#1a1a24] border-white/10 text-white">
          <DialogHeader>
            <DialogTitle className="text-red-400">
              Delete {deleteTarget?.kind === "destination" ? "Destination" : "Adventure"}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Are you sure you want to remove{" "}
              <span className="text-white font-medium">
                {deleteTarget?.kind === "destination" ? deleteTarget.row.name : deleteTarget?.row.title}
              </span>{" "}
              from the global site? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setDeleteTarget(null)} className="text-gray-400 hover:text-white hover:bg-white/5">Cancel</Button>
            <Button onClick={confirmDelete} className="bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30">Delete Forever</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Quick Edit Modal */}
      <Dialog open={!!editTarget} onOpenChange={() => setEditTarget(null)}>
        <DialogContent className="bg-[#1a1a24] border-white/10 text-white max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Adventure</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {[
              { label: "Title", key: "title" },
              { label: "Region", key: "region" },
              { label: "Region Tag", key: "region_tag" },
              { label: "Max Altitude", key: "max_altitude" },
              { label: "Best Season", key: "best_season" },
            ].map(({ label, key }) => (
              <div key={key} className="space-y-1">
                <label className="text-xs text-gray-500 uppercase">{label}</label>
                <Input
                  value={(editForm as any)[key]}
                  onChange={(e) => setEditForm({ ...editForm, [key]: e.target.value })}
                  className="bg-[#0a0a0f] border-white/10 text-white"
                />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase">Price (USD)</label>
                <Input
                  value={editForm.price_usd}
                  onChange={(e) => setEditForm({ ...editForm, price_usd: e.target.value })}
                  className="bg-[#0a0a0f] border-white/10 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase">Duration (Days)</label>
                <Input
                  value={editForm.duration_days}
                  onChange={(e) => setEditForm({ ...editForm, duration_days: e.target.value })}
                  className="bg-[#0a0a0f] border-white/10 text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase">Category</label>
                <Select value={editForm.category} onValueChange={(v) => setEditForm({ ...editForm, category: v })}>
                  <SelectTrigger className="bg-[#0a0a0f] border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a24] border-white/10 text-white">
                    {categories.filter((c) => c !== "All").map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase">Difficulty</label>
                <Select value={editForm.difficulty} onValueChange={(v) => setEditForm({ ...editForm, difficulty: v })}>
                  <SelectTrigger className="bg-[#0a0a0f] border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a24] border-white/10 text-white">
                    {["Easy", "Moderate", "Challenging", "Strenuous"].map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-gray-500 uppercase">Description</label>
              <textarea
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                rows={3}
                className="w-full bg-[#0a0a0f] border border-white/10 text-white rounded-md px-3 py-2 text-sm"
              />
            </div>

            {/* Card Preview Image (Cover Photo) */}
            <div className="pt-4 mt-2 border-t border-white/10 space-y-3">
              <h3 className="text-sm font-semibold text-white">Card Preview Image (Cover Photo)</h3>
              <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-4 items-start">
                <div className="space-y-2">
                  <FileDropzone
                    value={editForm.thumbnail_url || null}
                    onChange={(url) => setEditForm({ ...editForm, thumbnail_url: url || "" })}
                    label="Drop cover photo here or click to upload"
                  />
                  <Input
                    value={editForm.thumbnail_url}
                    onChange={(e) => setEditForm({ ...editForm, thumbnail_url: e.target.value })}
                    placeholder="…or paste an image URL"
                    className="bg-[#0a0a0f] border-white/10 text-white"
                  />
                  <p className="text-[11px] text-gray-500">
                    This image will be shown on mountain cards and search listings.
                  </p>
                </div>

                {/* Live card preview */}
                <div className="rounded-xl overflow-hidden border border-white/10 bg-[#0a0a0f]">
                  <div className="relative h-28 bg-white/5">
                    {editForm.thumbnail_url ? (
                      <img
                        src={editForm.thumbnail_url}
                        alt="Card preview"
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.opacity = "0.25"; }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[11px] text-gray-600">
                        No cover photo
                      </div>
                    )}
                  </div>
                  <div className="p-3 space-y-1">
                    <p className="text-xs font-semibold text-white line-clamp-1">{editForm.title || "Trek title"}</p>
                    <p className="text-[10px] text-gray-500 line-clamp-1">
                      {editForm.region || "Region"} · {editForm.duration_days || "–"} days
                    </p>
                    <p className="text-[11px] text-accent font-semibold">${editForm.price_usd || "0"}</p>
                  </div>
                </div>
              </div>
            </div>


            {/* Hero Photo Grid — 5 distinct slots */}
            <div className="pt-4 mt-2 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h3 className="text-sm font-semibold text-white">Gallery Images (Detail Page Grid)</h3>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setExtras({ ...extras, heroImages: ["", "", "", "", ""] })}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10 h-8 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" /> Clear all
                  </Button>
                  <Button
                    size="sm"
                    onClick={saveEdit}
                    className="bg-accent text-accent-foreground hover:bg-accent/90 h-8 text-xs"
                  >
                    Save all 5 photos
                  </Button>
                </div>
              </div>
              <p className="text-[11px] text-gray-500">
                Saved to <code>gallery_urls</code> — used only inside the 5-photo mosaic and lightbox on the trek
                details page (not on cards). Slot 1 is the large feature image on the left; slots 2–5 fill the
                right-hand 2×2 grid (slot 5 carries the "See all photos" badge). Upload from your device or paste an image URL.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {[0, 1, 2, 3, 4].map((i) => {
                  const labelMap = ["Main Hero Image", "Grid Image 1", "Grid Image 2", "Grid Image 3", "Grid Image 4"];
                  const url = extras.heroImages?.[i] || "";
                  const update = (val: string) => {
                    const next = [...(extras.heroImages || ["", "", "", "", ""])];
                    while (next.length < 5) next.push("");
                    next[i] = val;
                    setExtras({ ...extras, heroImages: next.slice(0, 5) });
                  };
                  return (
                    <div key={i} className="space-y-2 bg-[#0a0a0f]/60 border border-white/10 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">
                          {labelMap[i]}
                        </label>
                        {url && (
                          <button
                            type="button"
                            onClick={() => update("")}
                            title="Remove photo"
                            className="inline-flex items-center gap-1 h-6 px-2 rounded-md bg-red-500/15 hover:bg-red-500/25 text-red-400 text-[10px] font-semibold"
                          >
                            <Trash2 className="h-3 w-3" /> Remove
                          </button>
                        )}
                      </div>
                      {url ? (
                        <div className="relative rounded-md overflow-hidden border border-white/10">
                          <img
                            src={url}
                            alt={labelMap[i]}
                            className="w-full h-28 object-cover"
                            onError={(e) => { (e.currentTarget as HTMLImageElement).style.opacity = "0.25"; }}
                          />
                        </div>
                      ) : (
                        <FileDropzone
                          value={null}
                          onChange={(u) => update(u || "")}
                          label="Drag & drop or click"
                        />
                      )}
                      <Input
                        value={url}
                        onChange={(e) => update(e.target.value)}
                        placeholder="…or paste URL"
                        className="bg-[#0a0a0f] border-white/10 text-white text-xs"
                      />
                    </div>
                  );
                })}
              </div>
            </div>


            {/* 3-Tier Pricing */}
            <div className="pt-4 mt-2 border-t border-white/10 space-y-3">
              <h3 className="text-sm font-semibold text-white">Pricing — 3 Service Tiers (USD)</h3>
              <div className="grid grid-cols-3 gap-3">
                {(["standard", "medium", "luxury"] as const).map((tier) => (
                  <div key={tier} className="space-y-1">
                    <label className="text-[10px] text-gray-500 uppercase tracking-wider">{tier} Price</label>
                    <Input
                      type="number"
                      value={priceTiers[tier]}
                      onChange={(e) => setPriceTiers({ ...priceTiers, [tier]: e.target.value })}
                      placeholder="0"
                      className="bg-[#0a0a0f] border-white/10 text-white"
                    />
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-gray-500">The Standard tier syncs with the main Price field above.</p>
            </div>

            {/* Itinerary day-by-day editor */}
            <div className="pt-4 mt-2 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Itinerary (Day-by-day)</h3>
                <Button size="sm" onClick={() => setExtras({ ...extras, itinerary: [...extras.itinerary, { day: extras.itinerary.length + 1, title: "", detail: "" }] })} className="bg-accent text-accent-foreground hover:bg-accent/90 gap-1">
                  <Plus className="h-3.5 w-3.5" /> Add Day
                </Button>
              </div>
              {extras.itinerary.length === 0 && <p className="text-xs text-gray-500 italic">No itinerary days yet.</p>}
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {extras.itinerary.map((d, i) => (
                  <div key={i} className="grid grid-cols-[60px_1fr_auto] gap-2 items-start p-2 rounded-lg bg-[#0a0a0f] border border-white/10">
                    <Input
                      type="number"
                      value={d.day}
                      onChange={(e) => {
                        const it = [...extras.itinerary];
                        it[i] = { ...it[i], day: Number(e.target.value) || i + 1 };
                        setExtras({ ...extras, itinerary: it });
                      }}
                      className="bg-[#111118] border-white/10 text-white text-center"
                    />
                    <div className="space-y-1">
                      <Input
                        value={d.title}
                        onChange={(e) => {
                          const it = [...extras.itinerary];
                          it[i] = { ...it[i], title: e.target.value };
                          setExtras({ ...extras, itinerary: it });
                        }}
                        placeholder={`Day ${d.day} title`}
                        className="bg-[#111118] border-white/10 text-white"
                      />
                      <textarea
                        value={d.detail}
                        onChange={(e) => {
                          const it = [...extras.itinerary];
                          it[i] = { ...it[i], detail: e.target.value };
                          setExtras({ ...extras, itinerary: it });
                        }}
                        rows={2}
                        placeholder="Describe what happens on this day…"
                        className="w-full bg-[#111118] border border-white/10 text-white rounded-md px-2 py-1.5 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setExtras({ ...extras, itinerary: extras.itinerary.filter((_, j) => j !== i) })}
                      className="h-7 w-7 rounded-md bg-red-500/15 hover:bg-red-500/25 text-red-400 flex items-center justify-center"
                      title="Remove day"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* What's Included / Excluded */}
            <div className="pt-4 mt-2 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase">Price Includes (one per line)</label>
                <textarea
                  value={extras.includes.join("\n")}
                  onChange={(e) => setExtras({ ...extras, includes: e.target.value.split("\n").map((s) => s.trimEnd()).filter((s) => s.length > 0) })}
                  rows={6}
                  placeholder={"All meals during trek\nLicensed guide\nPermits & TIMS"}
                  className="w-full bg-[#0a0a0f] border border-emerald-500/20 text-white rounded-md px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase">Price Excludes (one per line)</label>
                <textarea
                  value={extras.excludes.join("\n")}
                  onChange={(e) => setExtras({ ...extras, excludes: e.target.value.split("\n").map((s) => s.trimEnd()).filter((s) => s.length > 0) })}
                  rows={6}
                  placeholder={"International flights\nTravel insurance\nTips for guide/porter"}
                  className="w-full bg-[#0a0a0f] border border-red-500/20 text-white rounded-md px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Bulk gallery upload (drop multiple) */}
            <div className="pt-4 mt-2 border-t border-white/10 space-y-3">
              <h3 className="text-sm font-semibold text-white">Trek Gallery — Bulk Upload</h3>
              <FileDropzone
                multiple
                label="Drop multiple images here or click to select"
                onChange={(urls) => {
                  setGallery((prev) => [
                    ...prev,
                    ...urls.map((url, i) => ({
                      image_url: url,
                      video_url: null,
                      media_type: "image",
                      caption: null,
                      sort_order: prev.length + i,
                      is_featured: false,
                      _new: true,
                    })),
                  ]);
                  toast.success(`${urls.length} image(s) added to gallery`);
                }}
              />
            </div>


            {/* Media Gallery */}
            <div className="pt-4 mt-2 border-t border-white/10 space-y-3">
              <h3 className="text-sm font-semibold text-white">Media Gallery (Images & Videos)</h3>
              <div className="flex gap-2">
                <Select value={newMediaType} onValueChange={(v) => setNewMediaType(v as "image" | "video")}>
                  <SelectTrigger className="w-28 bg-[#0a0a0f] border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a24] border-white/10 text-white">
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  value={newMediaUrl}
                  onChange={(e) => setNewMediaUrl(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addGalleryItem(); } }}
                  placeholder={newMediaType === "image" ? "Paste image URL…" : "Paste YouTube/video URL…"}
                  className="bg-[#0a0a0f] border-white/10 text-white flex-1"
                />
                <Button onClick={addGalleryItem} className="bg-accent text-accent-foreground hover:bg-accent/90 gap-1">
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>
              <p className="text-[10px] text-gray-500">Drag thumbnails to reorder. Click the red ✕ to remove.</p>
              {gallery.filter((g) => !g._deleted).length === 0 ? (
                <p className="text-xs text-gray-500 italic py-3 text-center">No media added yet</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-72 overflow-y-auto p-1">
                  {gallery.filter((g) => !g._deleted).map((g, visIdx) => {
                    const thumb = g.media_type === "image" ? g.image_url : (ytThumb(g.video_url) || "");
                    return (
                      <div
                        key={g.id || `new-${visIdx}`}
                        draggable
                        onDragStart={() => handleDragStart(visIdx)}
                        onDragOver={handleDragOver}
                        onDrop={() => handleDrop(visIdx)}
                        className={`group relative aspect-square rounded-lg overflow-hidden border border-white/10 bg-[#0a0a0f] cursor-move transition-all ${dragIdx === visIdx ? "opacity-40 scale-95" : "hover:border-accent/50"}`}
                      >
                        {thumb ? (
                          <img src={thumb} alt="" className="w-full h-full object-cover pointer-events-none" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-500 font-bold">
                            {g.media_type.toUpperCase()}
                          </div>
                        )}
                        {g.media_type === "video" && (
                          <div className="absolute top-1 left-1 bg-red-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">VIDEO</div>
                        )}
                        {g._new && (
                          <div className="absolute bottom-1 left-1 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">NEW</div>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const realIdx = gallery.findIndex((x) => x === g);
                            removeGalleryItem(realIdx);
                          }}
                          className="absolute top-1 right-1 h-6 w-6 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Remove"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                        <div className="absolute bottom-0 inset-x-0 bg-black/70 text-[9px] text-gray-300 px-1.5 py-0.5 truncate">
                          #{visIdx + 1} · {g.media_type}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>


            <div className="pt-4 mt-2 border-t border-white/10 space-y-4">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-accent" />
                <h3 className="text-sm font-semibold text-white">Payment Options</h3>
              </div>
              <p className="text-xs text-gray-500 -mt-2">
                Fill any of these to power the public "Book Now" button. Leave all blank to fall back to the booking modal.
              </p>

              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase">Stripe Payment Link or Price ID</label>
                <Input
                  value={editForm.stripe_price_id}
                  onChange={(e) => setEditForm({ ...editForm, stripe_price_id: e.target.value })}
                  placeholder="https://buy.stripe.com/... or price_XXXX"
                  className="bg-[#0a0a0f] border-white/10 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase">PayPal Payment Link</label>
                <Input
                  value={editForm.paypal_link}
                  onChange={(e) => setEditForm({ ...editForm, paypal_link: e.target.value })}
                  placeholder="https://paypal.me/... or https://www.paypal.com/..."
                  className="bg-[#0a0a0f] border-white/10 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-500 uppercase">Manual Payment Instructions</label>
                <textarea
                  value={editForm.manual_payment_info}
                  onChange={(e) => setEditForm({ ...editForm, manual_payment_info: e.target.value })}
                  rows={3}
                  placeholder="Bank details, wire transfer info, or other instructions shown to the customer."
                  className="w-full bg-[#0a0a0f] border border-white/10 text-white rounded-md px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditTarget(null)} className="text-gray-400">Cancel</Button>
            <Button onClick={saveEdit} className="bg-accent text-accent-foreground hover:bg-accent/90">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rich Trek Content & Dual Itinerary Editor */}
      <Dialog open={!!trekEditorTarget} onOpenChange={() => setTrekEditorTarget(null)}>
        <DialogContent className="bg-[#1a1a24] border-white/10 text-white max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-400" />
              <span>Trek Content &amp; Itinerary — {trekEditorTarget?.title}</span>
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Edit the overview narrative, 5-photo hero gallery, short day summary, and detailed day-by-day itinerary. Changes sync directly to the public trek page.
            </DialogDescription>
          </DialogHeader>
          {trekEditorTarget && (
            <TrekEditor
              slug={trekEditorTarget.slug}
              trekTitle={trekEditorTarget.title}
              onSaveSuccess={() => setTrekEditorTarget(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminInventory;
