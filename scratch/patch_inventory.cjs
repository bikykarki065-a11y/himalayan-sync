const fs = require("fs");
const p = "C:/Users/kiran karki/Desktop/himalayan-sync/src/pages/AdminInventory.tsx";
let s = fs.readFileSync(p, "utf8");
const nl = s.includes("\r\n") ? "\r\n" : "\n";
s = s.replace(/\r\n/g, "\n");

const replacements = [
  [
    '  TrendingUp, Package, MapPin, Filter, Users,\n} from "lucide-react";',
    '  TrendingUp, Package, MapPin, Filter, Users, BookOpen,\n} from "lucide-react";'
  ],
  [
    "  // Quick edit modal\n  const [editTarget, setEditTarget] = useState<Adventure | null>(null);",
    "  // Quick edit modal\n  const [editTarget, setEditTarget] = useState<Adventure | null>(null);\n  const [trekEditorTarget, setTrekEditorTarget] = useState<Adventure | null>(null);"
  ],
  [
`  // Inline price save
  const savePrice = async (id: string) => {
    const val = parseFloat(priceValue);
    if (isNaN(val) || val <= 0) { toast.error("Invalid price"); return; }
    const { error } = await supabase.from("adventures").update({ price_usd: val }).eq("id", id);
    if (error) toast.error("Failed to update price");
    else toast.success("Price updated!");
    setEditingPrice(null);
  };

  // Archive toggle
  const toggleArchive = async (adv: Adventure) => {
    const { error } = await supabase.from("adventures").update({ is_archived: !adv.is_archived }).eq("id", adv.id);
    if (error) toast.error("Failed to update");
    else toast.success(adv.is_archived ? "Adventure restored!" : "Adventure archived!");
  };

  // Delete (handles adventures and destinations)
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "adventure") {
      const { error } = await supabase.from("adventures").delete().eq("id", deleteTarget.row.id);
      if (error) toast.error("Failed to delete");
      else toast.success("Adventure deleted permanently.");
    } else {
      const { error } = await supabase.from("destinations").delete().eq("id", deleteTarget.row.id);
      if (error) toast.error("Failed to delete");
      else toast.success("Destination deleted permanently.");
    }
    setDeleteTarget(null);
  };`,
`  // Inline price save
  const savePrice = async (id: string) => {
    const val = parseFloat(priceValue);
    if (isNaN(val) || val <= 0) { toast.error("Invalid price"); return; }
    setAdventures((prev) => prev.map((a) => (a.id === id ? { ...a, price_usd: val } : a)));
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
  };`
  ],
  [
`    const { data } = await supabase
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
    })));`,
`    if (String(adv.id).startsWith("fallback-")) {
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
    }`
  ],
  [
`    let error: { message?: string } | null = null;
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
    if (error) { toast.error("Failed to save: " + error.message); return; }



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

    try {
      saveTripExtras(editTarget.id || editTarget.slug, extras);
      localStorage.setItem(\`tripPriceTiers:\${editTarget.id || editTarget.slug}\`, JSON.stringify(priceTiers));
    } catch { /* quota — non-fatal */ }

    toast.success("Adventure updated!");
    setEditTarget(null);`,
`    // Always persist local extras, price tiers, and local state first so offline edits never fail
    try {
      saveTripExtras(editTarget.id || editTarget.slug, extras);
      saveTripExtras(editTarget.slug, extras);
      localStorage.setItem(\`tripPriceTiers:\${editTarget.id || editTarget.slug}\`, JSON.stringify(priceTiers));
      localStorage.setItem(\`tripPriceTiers:\${editTarget.slug}\`, JSON.stringify(priceTiers));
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
    setEditTarget(null);`
  ],
  [
`                            <Button size="sm" variant="ghost" onClick={() => openEdit(adv)} className="h-8 w-8 p-0 text-gray-400 hover:text-white hover:bg-white/5" title="Edit">
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>`,
`                            <Button size="sm" variant="ghost" onClick={() => setTrekEditorTarget(adv)} className="h-8 px-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 gap-1 text-xs" title="Edit Overview, Photo Gallery & Dual Itinerary">
                              <BookOpen className="h-3.5 w-3.5" />
                              <span className="hidden xl:inline">Content</span>
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => openEdit(adv)} className="h-8 w-8 p-0 text-gray-400 hover:text-white hover:bg-white/5" title="Quick Edit">
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>`
  ],
  [
`      </Dialog>
    </AdminLayout>`,
`      </Dialog>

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
    </AdminLayout>`
  ]
];

for (let i = 0; i < replacements.length; i++) {
  const [find, rep] = replacements[i];
  if (!s.includes(find)) {
    console.error("Missing target #" + i);
    process.exit(1);
  }
  s = s.replace(find, rep);
}

fs.writeFileSync(p, s.replace(/\n/g, nl), "utf8");
console.log("Successfully updated AdminInventory.tsx");
