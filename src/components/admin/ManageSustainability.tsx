import { useEffect, useState } from "react";
import { Leaf, Save, Upload, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface Row {
  id?: string;
  hero_title: string;
  hero_subtitle: string;
  hero_image_url: string;
  body_html: string;
  certification_images: string[];
}

const uploadImg = async (file: File) => {
  const path = `sustainability/${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
  const { error } = await supabase.storage.from("adventure-images").upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from("adventure-images").getPublicUrl(path);
  return data.publicUrl;
};

const ManageSustainability = () => {
  const [row, setRow] = useState<Row>({ hero_title: "", hero_subtitle: "", hero_image_url: "", body_html: "", certification_images: [] });

  const load = async () => {
    const { data } = await (supabase.from as any)("sustainability_content").select("*").eq("singleton", true).maybeSingle();
    if (data) {
      setRow({
        id: data.id,
        hero_title: data.hero_title || "",
        hero_subtitle: data.hero_subtitle || "",
        hero_image_url: data.hero_image_url || "",
        body_html: data.body_html || "",
        certification_images: Array.isArray(data.certification_images) ? data.certification_images : [],
      });
    }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    const payload = {
      hero_title: row.hero_title, hero_subtitle: row.hero_subtitle,
      hero_image_url: row.hero_image_url || null, body_html: row.body_html,
      certification_images: row.certification_images, singleton: true,
    };
    const res = row.id
      ? await (supabase.from as any)("sustainability_content").update(payload).eq("id", row.id)
      : await (supabase.from as any)("sustainability_content").insert(payload);
    if (res.error) return toast.error(res.error.message);
    toast.success("Sustainability policy saved");
    load();
  };

  const addCert = async (f: File) => {
    try { const url = await uploadImg(f); setRow({ ...row, certification_images: [...row.certification_images, url] }); }
    catch (e: any) { toast.error(e.message || "Upload failed"); }
  };

  const removeCert = (i: number) =>
    setRow({ ...row, certification_images: row.certification_images.filter((_, idx) => idx !== i) });

  const uploadHero = async (f: File) => {
    try { const url = await uploadImg(f); setRow({ ...row, hero_image_url: url }); }
    catch (e: any) { toast.error(e.message || "Upload failed"); }
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Leaf className="h-5 w-5 text-accent" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">Sustainability Policy</h2>
            <p className="text-xs text-gray-500">Public page at /sustainability.</p>
          </div>
        </div>
        <Button size="sm" onClick={save} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
          <Save className="h-4 w-4 mr-1" /> Save
        </Button>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Hero Title</Label>
            <Input value={row.hero_title} onChange={(e) => setRow({ ...row, hero_title: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Hero Subtitle</Label>
            <Input value={row.hero_subtitle} onChange={(e) => setRow({ ...row, hero_subtitle: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
        </div>
        <div>
          <Label className="text-[10px] uppercase tracking-wider text-gray-400">Hero Image</Label>
          <div className="flex gap-2 items-center">
            {row.hero_image_url && <img src={row.hero_image_url} className="w-16 h-10 rounded-md object-cover" alt="" />}
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs px-3 py-2 rounded-lg border border-white/10 bg-[#0a0a0f] hover:bg-white/5">
              <Upload className="h-3.5 w-3.5" /> Upload
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadHero(e.target.files[0])} />
            </label>
            <Input value={row.hero_image_url} onChange={(e) => setRow({ ...row, hero_image_url: e.target.value })} placeholder="…or URL" className="bg-[#0a0a0f] border-white/10 text-white text-xs flex-1" />
          </div>
        </div>
        <div>
          <Label className="text-[10px] uppercase tracking-wider text-gray-400">Body (HTML — rich text)</Label>
          <Textarea rows={10} value={row.body_html} onChange={(e) => setRow({ ...row, body_html: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white font-mono text-xs" />
        </div>
        <div>
          <Label className="text-[10px] uppercase tracking-wider text-gray-400">Certification Images</Label>
          <div className="flex flex-wrap gap-3 mt-2">
            {row.certification_images.map((url, i) => (
              <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden bg-white/5 border border-white/10">
                <img src={url} alt="" className="w-full h-full object-contain" />
                <button onClick={() => removeCert(i)} className="absolute top-1 right-1 h-6 w-6 rounded-full bg-red-500/80 hover:bg-red-500 text-white flex items-center justify-center">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
            <label className="w-24 h-24 rounded-lg border-2 border-dashed border-white/20 hover:border-accent flex flex-col items-center justify-center cursor-pointer text-gray-400 hover:text-accent">
              <Upload className="h-5 w-5" />
              <span className="text-[10px] mt-1">Add</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && addCert(e.target.files[0])} />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageSustainability;
