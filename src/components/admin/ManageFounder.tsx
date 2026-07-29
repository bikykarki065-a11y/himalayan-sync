import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSiteConfig } from "@/hooks/useSiteConfig";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Save, UserSquare } from "lucide-react";
import FileDropzone from "@/components/admin/FileDropzone";

type FounderState = { name: string; title: string; image: string; bio: string };
const DEFAULTS: FounderState = {
  name: "Unish Karki", title: "Co-Founder & Chief Strategy Officer", image: "", bio: "",
};
const KEYS = { name: "founder_name", title: "founder_title", image: "founder_image", bio: "founder_bio" } as const;

const ManageFounder = () => {
  const qc = useQueryClient();
  const { data: configs = [] } = useSiteConfig("founder");
  const [state, setState] = useState<FounderState>(DEFAULTS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const next = { ...DEFAULTS };
    configs.forEach((c) => {
      if (c.config_key === KEYS.name) next.name = c.config_value;
      if (c.config_key === KEYS.title) next.title = c.config_value;
      if (c.config_key === KEYS.image) next.image = c.config_value;
      if (c.config_key === KEYS.bio) next.bio = c.config_value;
    });
    setState(next);
  }, [configs]);

  const upsert = async (key: string, value: string, label: string) => {
    const existing = configs.find((c) => c.config_key === key);
    if (existing) {
      return supabase.from("site_config").update({ config_value: value, label }).eq("id", existing.id);
    }
    return supabase.from("site_config").insert({ config_key: key, config_value: value, config_group: "founder", label });
  };

  const save = async () => {
    setSaving(true);
    localStorage.setItem("founder_profile", JSON.stringify(state));
    try {
      await Promise.all([
        upsert(KEYS.name, state.name, "Founder Name"),
        upsert(KEYS.title, state.title, "Founder Title"),
        upsert(KEYS.image, state.image, "Founder Image URL"),
        upsert(KEYS.bio, state.bio, "Founder Bio"),
      ]);
      toast.success("Founder profile updated");
      qc.invalidateQueries({ queryKey: ["site-config"] });
    } catch (e: any) {
      toast.error(`Save failed: ${e?.message || "database unreachable"}`);
    } finally {
      setSaving(false);
    }
  };

  const onUpload = async (file: File) => {
    const path = `founder/${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    const { error } = await supabase.storage.from("public-media").upload(path, file, { upsert: true });
    if (error) {
      const reader = new FileReader();
      reader.onload = () => setState((p) => ({ ...p, image: String(reader.result || "") }));
      reader.readAsDataURL(file);
      return;
    }
    const { data: pub } = supabase.storage.from("public-media").getPublicUrl(path);
    setState((p) => ({ ...p, image: pub.publicUrl }));
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
          <UserSquare className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-white">Meet Our Founder</h2>
          <p className="text-xs text-gray-500">Displayed on the About page.</p>
        </div>
      </div>

      <div className="grid md:grid-cols-[160px_1fr] gap-6">
        <div className="space-y-2">
          <div className="w-40 h-40 rounded-xl bg-[#0a0a0f] border border-white/10 overflow-hidden flex items-center justify-center">
            {state.image ? (
              <img src={state.image} alt={state.name} className="w-full h-full object-cover" />
            ) : (
              <UserSquare className="h-10 w-10 text-gray-600" />
            )}
          </div>
          <FileDropzone
            label="Drop portrait or click to upload"
            value={state.image || null}
            onChange={(dataUrl) => {
              if (!dataUrl) { setState((p) => ({ ...p, image: "" })); return; }
              // Try to upload to storage; if it fails, keep the data URL as inline fallback.
              fetch(dataUrl)
                .then((r) => r.blob())
                .then(async (blob) => {
                  const file = new File([blob], `founder-${Date.now()}.png`, { type: blob.type || "image/png" });
                  await onUpload(file);
                })
                .catch(() => setState((p) => ({ ...p, image: dataUrl })));
            }}
          />

          <Input
            value={state.image}
            onChange={(e) => setState((p) => ({ ...p, image: e.target.value }))}
            placeholder="…or image URL"
            className="rounded-lg bg-[#0a0a0f] border-white/10 text-white text-xs"
          />
        </div>

        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs text-gray-400">Founder Name</Label>
              <Input value={state.name} onChange={(e) => setState((p) => ({ ...p, name: e.target.value }))}
                className="rounded-lg bg-[#0a0a0f] border-white/10 text-white text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-gray-400">Founder Title</Label>
              <Input value={state.title} onChange={(e) => setState((p) => ({ ...p, title: e.target.value }))}
                className="rounded-lg bg-[#0a0a0f] border-white/10 text-white text-sm" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-gray-400">Founder's Message / Bio</Label>
            <Textarea rows={6} value={state.bio} onChange={(e) => setState((p) => ({ ...p, bio: e.target.value }))}
              placeholder="A paragraph or two from the founder…"
              className="rounded-lg bg-[#0a0a0f] border-white/10 text-white text-sm" />
          </div>
          <div className="flex justify-end">
            <Button onClick={save} disabled={saving} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-lg">
              <Save className="h-4 w-4 mr-2" /> {saving ? "Saving…" : "Save Founder Profile"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageFounder;
