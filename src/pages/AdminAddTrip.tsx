import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mountain, ArrowLeft, ArrowRight, Check, Upload, Loader2, Plus, Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { hasLocalAdminAccess } from "@/lib/adminBypass";
import { toast } from "sonner";
import MediaGalleryManager from "@/components/admin/MediaGalleryManager";

const categories = ["Classic Treks", "Luxury Treks", "Peak Climbing", "Remote Expeditions", "Cultural Tours"];
const difficulties = ["Easy", "Moderate", "Challenging", "Strenuous"];
const seasonOptions = ["Spring", "Summer", "Autumn", "Winter"];

interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  altitude: string;
  walkHours: string;
  accommodation: string;
  highlight: string;
}

interface Destination {
  id: string;
  name: string;
  slug: string;
  region_tag: string;
}

const AdminAddTrip = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [savedAdventureId, setSavedAdventureId] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    category: "Classic Treks",
    region: "",
    region_tag: "",
    duration_days: "",
    difficulty: "Moderate",
    price_usd: "",
    rating: "4.5",
    best_season: "",
    season_tags: [] as string[],
    max_altitude: "",
    description: "",
    destination_id: "",
  });

  const [itinerary, setItinerary] = useState<ItineraryDay[]>([]);

  useEffect(() => {
    if (!hasLocalAdminAccess()) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!session) navigate("/admin/login");
      }).catch(() => {});
    }

    supabase.from("destinations" as any).select("id, name, slug, region_tag").then(({ data }) => {
      if (data) setDestinations(data as any);
    });
  }, [navigate]);

  // Use a callback-based field updater to avoid focus loss
  const updateField = useCallback((field: string, value: string) => {
    setForm(prev => {
      const updated = { ...prev, [field]: value };
      // Auto-generate slug when title changes
      if (field === "title") {
        updated.slug = value
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, "")
          .replace(/\s+/g, "-")
          .replace(/-+/g, "-")
          .trim();
      }
      return updated;
    });
  }, []);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const toggleSeason = (s: string) => {
    setForm(f => ({
      ...f,
      season_tags: f.season_tags.includes(s) ? f.season_tags.filter(t => t !== s) : [...f.season_tags, s],
    }));
  };

  // Itinerary builder
  const addDay = () => {
    setItinerary(prev => [...prev, {
      day: prev.length + 1,
      title: "",
      description: "",
      altitude: "",
      walkHours: "",
      accommodation: "Tea House",
      highlight: "",
    }]);
  };

  const updateDay = (index: number, field: keyof ItineraryDay, value: string | number) => {
    setItinerary(prev => prev.map((d, i) => i === index ? { ...d, [field]: value } : d));
  };

  const removeDay = (index: number) => {
    setItinerary(prev => prev.filter((_, i) => i !== index).map((d, i) => ({ ...d, day: i + 1 })));
  };

  const handleSubmit = async () => {
    if (!form.title || !form.slug || !form.region || !form.region_tag || !form.duration_days || !form.price_usd) {
      toast.error("Please fill all required fields");
      return;
    }
    setSaving(true);

    let mainImageUrl: string | null = null;
    if (imageFile) {
      const ext = imageFile.name.split(".").pop();
      const path = `${form.slug}/main.${ext}`;
      const { error: uploadErr } = await supabase.storage.from("adventure-images").upload(path, imageFile, { upsert: true });
      if (uploadErr) {
        toast.error("Image upload failed: " + uploadErr.message);
        setSaving(false);
        return;
      }
      const { data: urlData } = supabase.storage.from("adventure-images").getPublicUrl(path);
      mainImageUrl = urlData.publicUrl;
    }

    const insertData: Record<string, unknown> = {
      title: form.title,
      slug: form.slug,
      category: form.category,
      region: form.region,
      region_tag: form.region_tag,
      duration_days: parseInt(form.duration_days),
      difficulty: form.difficulty,
      price_usd: parseFloat(form.price_usd),
      rating: parseFloat(form.rating),
      best_season: form.best_season,
      season_tags: form.season_tags,
      max_altitude: form.max_altitude,
      description: form.description,
      main_image: mainImageUrl,
      itinerary: itinerary.length > 0 ? itinerary : [],
      destination_id: form.destination_id || null,
    };
    const { data: inserted, error } = await supabase
      .from("adventures")
      .insert(insertData as any)
      .select("id")
      .single();

    setSaving(false);
    if (error) {
      toast.error("Failed to save: " + error.message);
    } else {
      toast.success("Adventure saved — now add gallery media below");
      if (inserted && (inserted as any).id) {
        setSavedAdventureId((inserted as any).id as string);
      } else {
        navigate("/admin/inventory");
      }
    }
  };

  const steps = [
    { num: 1, label: "Basic Info" },
    { num: 2, label: "Details" },
    { num: 3, label: "Itinerary" },
    { num: 4, label: "Image & Review" },
  ];

  const Field = ({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) => (
    <div className="space-y-1.5">
      <label className="text-xs text-gray-400 uppercase tracking-wider">{label}{required && <span className="text-red-400 ml-1">*</span>}</label>
      {children}
    </div>
  );

  const inputClass = "bg-[#0a0a0f] border-white/10 text-white placeholder:text-gray-600 rounded-xl";

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <header className="sticky top-0 z-50 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <button onClick={() => navigate("/admin/inventory")} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <h1 className="font-bold">Add New Adventure</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center gap-2">
              <button
                onClick={() => setStep(s.num)}
                className={`w-8 h-8 rounded-full text-sm font-medium flex items-center justify-center transition-all ${
                  step === s.num ? "bg-accent text-accent-foreground" :
                  step > s.num ? "bg-green-500/20 text-green-400 border border-green-500/30" :
                  "bg-white/5 text-gray-500"
                }`}
              >
                {step > s.num ? <Check className="h-4 w-4" /> : s.num}
              </button>
              <span className={`text-xs hidden sm:inline ${step === s.num ? "text-white" : "text-gray-500"}`}>{s.label}</span>
              {i < steps.length - 1 && <div className="w-8 h-px bg-white/10" />}
            </div>
          ))}
        </div>

        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-[#111118] border border-white/5 rounded-2xl p-8"
        >
          {step === 1 && (
            <div className="space-y-5">
              <Field label="Title" required>
                <Input value={form.title} onChange={e => updateField("title", e.target.value)} className={inputClass} placeholder="e.g. Everest Base Camp Trek" />
              </Field>
              <Field label="Slug (auto-generated)">
                <Input value={form.slug} onChange={e => updateField("slug", e.target.value)} className={inputClass} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Category" required>
                  <Select value={form.category} onValueChange={v => updateField("category", v)}>
                    <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#1a1a24] border-white/10 text-white">
                      {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Difficulty" required>
                  <Select value={form.difficulty} onValueChange={v => updateField("difficulty", v)}>
                    <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-[#1a1a24] border-white/10 text-white">
                      {difficulties.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Region" required>
                  <Input value={form.region} onChange={e => updateField("region", e.target.value)} className={inputClass} placeholder="e.g. Khumbu, Solukhumbu" />
                </Field>
                <Field label="Region Tag" required>
                  <Input value={form.region_tag} onChange={e => updateField("region_tag", e.target.value)} className={inputClass} placeholder="e.g. Everest" />
                </Field>
              </div>
              <Field label="Destination">
                <Select value={form.destination_id} onValueChange={v => updateField("destination_id", v)}>
                  <SelectTrigger className={inputClass}><SelectValue placeholder="Select a destination..." /></SelectTrigger>
                  <SelectContent className="bg-[#1a1a24] border-white/10 text-white">
                    {destinations.map(d => <SelectItem key={d.id} value={d.id}>{d.name} ({d.region_tag})</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-4">
                <Field label="Duration (Days)" required>
                  <Input type="number" value={form.duration_days} onChange={e => updateField("duration_days", e.target.value)} className={inputClass} placeholder="14" />
                </Field>
                <Field label="Price (USD)" required>
                  <Input type="number" value={form.price_usd} onChange={e => updateField("price_usd", e.target.value)} className={inputClass} placeholder="1499" />
                </Field>
                <Field label="Rating">
                  <Input type="number" step="0.1" min="1" max="5" value={form.rating} onChange={e => updateField("rating", e.target.value)} className={inputClass} />
                </Field>
              </div>
              <Field label="Max Altitude">
                <Input value={form.max_altitude} onChange={e => updateField("max_altitude", e.target.value)} className={inputClass} placeholder="e.g. 5,364m" />
              </Field>
              <Field label="Best Season">
                <Input value={form.best_season} onChange={e => updateField("best_season", e.target.value)} className={inputClass} placeholder="e.g. Mar–May, Sep–Nov" />
              </Field>
              <Field label="Season Tags">
                <div className="flex flex-wrap gap-2">
                  {seasonOptions.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSeason(s)}
                      className={`px-4 py-2 rounded-full text-sm border transition-all ${
                        form.season_tags.includes(s)
                          ? "bg-accent/20 text-accent border-accent/30"
                          : "bg-white/5 text-gray-400 border-white/10 hover:border-white/20"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Description">
                <textarea
                  value={form.description}
                  onChange={e => updateField("description", e.target.value)}
                  rows={4}
                  className="w-full bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-3 py-2 text-sm placeholder:text-gray-600"
                  placeholder="Describe the adventure..."
                />
              </Field>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold">Day-by-Day Itinerary</h3>
                  <p className="text-xs text-gray-500">Add each day of the trek</p>
                </div>
                <Button onClick={addDay} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl gap-2">
                  <Plus className="h-4 w-4" /> Add Day
                </Button>
              </div>

              {itinerary.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                  <Mountain className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No itinerary days added yet</p>
                  <p className="text-xs text-gray-600 mt-1">Click "Add Day" to start building</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                  {itinerary.map((day, i) => (
                    <div key={i} className="bg-[#0a0a0f] border border-white/10 rounded-xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-accent">Day {day.day}</span>
                        <Button size="sm" variant="ghost" onClick={() => removeDay(i)} className="h-7 w-7 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <Input value={day.title} onChange={e => updateDay(i, "title", e.target.value)} className={inputClass} placeholder="Day title (e.g. Fly to Lukla)" />
                      <textarea
                        value={day.description}
                        onChange={e => updateDay(i, "description", e.target.value)}
                        rows={2}
                        className="w-full bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-3 py-2 text-sm placeholder:text-gray-600"
                        placeholder="Activity description..."
                      />
                      <div className="grid grid-cols-3 gap-3">
                        <Input value={day.altitude} onChange={e => updateDay(i, "altitude", e.target.value)} className={inputClass} placeholder="Altitude" />
                        <Input value={day.walkHours} onChange={e => updateDay(i, "walkHours", e.target.value)} className={inputClass} placeholder="Walk hours" />
                        <Input value={day.accommodation} onChange={e => updateDay(i, "accommodation", e.target.value)} className={inputClass} placeholder="Accommodation" />
                      </div>
                      <Input value={day.highlight} onChange={e => updateDay(i, "highlight", e.target.value)} className={inputClass} placeholder="Highlight (e.g. 🏔️ SUMMIT DAY!)" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <Field label="Main Cover Banner" required>
                <div className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center hover:border-accent/30 transition-colors">
                  {imagePreview ? (
                    <div className="space-y-3">
                      <img src={imagePreview} alt="Preview" className="w-full max-h-48 object-cover rounded-lg" />
                      <p className="text-[11px] text-gray-500">This image will replace the hero banner on the trek detail page.</p>
                      <Button variant="ghost" onClick={() => { setImageFile(null); setImagePreview(null); }} className="text-gray-400 text-xs">Remove</Button>
                    </div>
                  ) : (
                    <label className="cursor-pointer">
                      <Upload className="h-8 w-8 text-gray-500 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">Click to upload Main Cover Banner</p>
                      <p className="text-xs text-gray-600">Saved to <code>adventure-images</code> bucket → <code>main_image</code> column</p>
                      <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
                    </label>
                  )}
                </div>
              </Field>

              {savedAdventureId && (
                <div className="bg-[#0a0a0f] border border-white/10 rounded-xl p-5">
                  <MediaGalleryManager adventureId={savedAdventureId} slug={form.slug} />
                  <div className="flex justify-end mt-5 pt-4 border-t border-white/5">
                    <Button onClick={() => navigate("/admin/inventory")} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
                      Finish & Back to Inventory
                    </Button>
                  </div>
                </div>
              )}

              <div className="bg-[#0a0a0f] rounded-xl p-6 space-y-3">
                <h3 className="font-bold text-lg mb-4">Review</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    ["Title", form.title],
                    ["Category", form.category],
                    ["Region", form.region],
                    ["Difficulty", form.difficulty],
                    ["Duration", `${form.duration_days} days`],
                    ["Price", `$${form.price_usd}`],
                    ["Altitude", form.max_altitude],
                    ["Rating", `${form.rating}/5`],
                    ["Itinerary Days", `${itinerary.length} days`],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <span className="text-gray-500">{k}: </span>
                      <span className="text-white">{v || "—"}</span>
                    </div>
                  ))}
                </div>
                {form.description && (
                  <p className="text-xs text-gray-400 mt-3 line-clamp-2">{form.description}</p>
                )}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/5">
            {step > 1 ? (
              <Button variant="ghost" onClick={() => setStep(step - 1)} className="text-gray-400 hover:text-white gap-2">
                <ArrowLeft className="h-4 w-4" /> Previous
              </Button>
            ) : <div />}
            {step < 4 ? (
              <Button onClick={() => setStep(step + 1)} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl gap-2">
                Next <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={saving} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl gap-2">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {saving ? "Saving..." : "Publish Adventure"}
              </Button>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default AdminAddTrip;
