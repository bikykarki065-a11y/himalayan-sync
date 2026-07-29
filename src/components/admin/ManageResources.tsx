import { useEffect, useState } from "react";
import { Plus, Trash2, Save, FileArchive, Upload, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface Resource {
  id: string;
  title: string;
  description: string | null;
  file_url: string;
  file_type: string | null;
  category: string | null;
}

type Draft = Omit<Resource, "id"> & { id?: string };
const empty = (): Draft => ({ title: "", description: "", file_url: "", file_type: "", category: "general" });

const upload = async (file: File): Promise<{ url: string; type: string }> => {
  const path = `resources/${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
  const { error } = await supabase.storage.from("adventure-images").upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from("adventure-images").getPublicUrl(path);
  return { url: data.publicUrl, type: file.type || file.name.split(".").pop() || "" };
};

const ManageResources = () => {
  const [rows, setRows] = useState<Resource[]>([]);
  const [newRow, setNewRow] = useState<Draft | null>(null);

  const load = async () => {
    const { data } = await (supabase.from as any)("resources").select("*").order("created_at", { ascending: false });
    setRows((data as Resource[]) || []);
  };
  useEffect(() => { load(); }, []);

  const save = async (d: Draft) => {
    if (!d.title || !d.file_url) return toast.error("Title and file required");
    const payload = { title: d.title, description: d.description || null, file_url: d.file_url, file_type: d.file_type || null, category: d.category || "general" };
    const res = d.id
      ? await (supabase.from as any)("resources").update(payload).eq("id", d.id)
      : await (supabase.from as any)("resources").insert(payload);
    if (res.error) return toast.error(res.error.message);
    toast.success(d.id ? "Updated" : "Uploaded");
    setNewRow(null); load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this resource?")) return;
    const { error } = await (supabase.from as any)("resources").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); load();
  };

  const Row = ({ row }: { row: Draft }) => {
    const [d, setD] = useState(row);
    const [busy, setBusy] = useState(false);
    const onFile = async (f: File) => {
      setBusy(true);
      try { const r = await upload(f); setD({ ...d, file_url: r.url, file_type: r.type, title: d.title || f.name }); toast.success("Uploaded"); }
      catch (e: any) { toast.error(e.message || "Upload failed"); }
      finally { setBusy(false); }
    };
    return (
      <div className="p-4 rounded-xl bg-[#0a0a0f] border border-white/10 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Title</Label>
            <Input value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
          <div>
            <Label className="text-[10px] uppercase tracking-wider text-gray-400">Category</Label>
            <Input value={d.category || ""} onChange={(e) => setD({ ...d, category: e.target.value })} placeholder="brochure / award / policy" className="bg-[#0a0a0f] border-white/10 text-white" />
          </div>
        </div>
        <div>
          <Label className="text-[10px] uppercase tracking-wider text-gray-400">Description</Label>
          <Textarea rows={2} value={d.description || ""} onChange={(e) => setD({ ...d, description: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white" />
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <label className={`inline-flex items-center gap-2 cursor-pointer text-xs px-3 py-2 rounded-lg border border-white/10 bg-[#0a0a0f] hover:bg-white/5 ${busy ? "opacity-60" : ""}`}>
            <Upload className="h-3.5 w-3.5" /> {busy ? "Uploading…" : "Upload file"}
            <input type="file" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
          </label>
          {d.file_url && <a href={d.file_url} target="_blank" rel="noopener noreferrer" className="text-xs text-accent inline-flex items-center gap-1 hover:underline"><ExternalLink className="h-3 w-3" /> View</a>}
        </div>
        <Input value={d.file_url} onChange={(e) => setD({ ...d, file_url: e.target.value })} placeholder="…or paste file URL" className="bg-[#0a0a0f] border-white/10 text-white text-xs" />
        <div className="flex gap-2 justify-end">
          <Button size="sm" onClick={() => save(d)} className="bg-accent text-accent-foreground hover:bg-accent/90"><Save className="h-4 w-4 mr-1" /> Save</Button>
          {d.id && <Button size="sm" onClick={() => remove(d.id!)} className="bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/20"><Trash2 className="h-4 w-4" /></Button>}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
            <FileArchive className="h-5 w-5 text-accent" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">Resource Manager</h2>
            <p className="text-xs text-gray-500">PDFs, certificates, awards — linkable from any page.</p>
          </div>
        </div>
        <Button size="sm" onClick={() => setNewRow(empty())} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
          <Plus className="h-4 w-4 mr-1" /> Add Resource
        </Button>
      </div>
      <div className="space-y-3">
        {rows.length === 0 && !newRow && <p className="text-sm text-gray-500">No resources yet.</p>}
        {rows.map((r) => <Row key={r.id} row={r} />)}
        {newRow && <Row row={newRow} />}
      </div>
    </div>
  );
};

export default ManageResources;
