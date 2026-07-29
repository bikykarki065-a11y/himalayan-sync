import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useFooterLinks, FooterLink } from "@/hooks/useSiteContent";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Save, Trash2, Link2 } from "lucide-react";

type Draft = { id?: string; label: string; url_route: string; sort_order: number };

const ManageFooterLinks = () => {
  const queryClient = useQueryClient();
  const { data: links = [], isLoading } = useFooterLinks();
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [newRow, setNewRow] = useState<Draft | null>(null);

  useEffect(() => {
    const m: Record<string, Draft> = {};
    links.forEach((l) => { m[l.id] = { id: l.id, label: l.label, url_route: l.url_route, sort_order: l.sort_order ?? 0 }; });
    setDrafts(m);
  }, [links]);

  const save = async (d: Draft) => {
    if (!d.label || !d.url_route) return toast.error("Label and URL required");
    const payload = { label: d.label, url_route: d.url_route, sort_order: d.sort_order ?? 0 };
    if (d.id) {
      const { error } = await (supabase.from as any)("footer_links").update(payload).eq("id", d.id);
      if (error) return toast.error(error.message);
      toast.success("Updated");
    } else {
      const { error } = await (supabase.from as any)("footer_links").insert(payload);
      if (error) return toast.error(error.message);
      toast.success("Added");
      setNewRow(null);
    }
    queryClient.invalidateQueries({ queryKey: ["footer_links"] });
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this link?")) return;
    const { error } = await (supabase.from as any)("footer_links").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    queryClient.invalidateQueries({ queryKey: ["footer_links"] });
  };

  const renderRow = (d: Draft, key: string, onChange: (n: Draft) => void) => (
    <div key={key} className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr_90px_auto] gap-3 items-end p-3 rounded-xl bg-[#0a0a0f] border border-white/10">
      <div>
        <Label className="text-[10px] uppercase tracking-wider text-gray-400">Label</Label>
        <Input value={d.label} onChange={(e) => onChange({ ...d, label: e.target.value })} className="bg-[#0a0a0f] border-white/10 text-white" />
      </div>
      <div>
        <Label className="text-[10px] uppercase tracking-wider text-gray-400">URL / Route</Label>
        <Input value={d.url_route} onChange={(e) => onChange({ ...d, url_route: e.target.value })} placeholder="/about or https://..." className="bg-[#0a0a0f] border-white/10 text-white" />
      </div>
      <div>
        <Label className="text-[10px] uppercase tracking-wider text-gray-400">Order</Label>
        <Input type="number" value={d.sort_order} onChange={(e) => onChange({ ...d, sort_order: Number(e.target.value) || 0 })} className="bg-[#0a0a0f] border-white/10 text-white" />
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => save(d)} className="bg-accent text-accent-foreground hover:bg-accent/90"><Save className="h-4 w-4" /></Button>
        {d.id && <Button size="sm" onClick={() => remove(d.id!)} className="bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/20"><Trash2 className="h-4 w-4" /></Button>}
      </div>
    </div>
  );

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
            <Link2 className="h-5 w-5 text-accent" />
          </div>
          <h2 className="font-display text-lg font-bold text-white">Footer Quick Links</h2>
        </div>
        <Button size="sm" onClick={() => setNewRow({ label: "", url_route: "", sort_order: (links.at(-1)?.sort_order ?? 0) + 10 })} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
          <Plus className="h-4 w-4 mr-1" /> Add Link
        </Button>
      </div>

      {isLoading ? (
        <p className="text-gray-500 text-sm">Loading…</p>
      ) : (
        <div className="space-y-3">
          {links.length === 0 && !newRow && <p className="text-sm text-gray-500">No links yet.</p>}
          {links.map((l) => {
            const d = drafts[l.id]; if (!d) return null;
            return renderRow(d, l.id, (n) => setDrafts((p) => ({ ...p, [l.id]: n })));
          })}
          {newRow && renderRow(newRow, "__new__", (n) => setNewRow(n))}
        </div>
      )}
    </div>
  );
};

export default ManageFooterLinks;
