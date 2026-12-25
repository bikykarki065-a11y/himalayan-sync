import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Save, Trash2, Upload, Image as ImageIcon, X } from "lucide-react";
import {
  useAffiliations,
  useSustainabilityPillars,
  useSustainabilityMetrics,
  useLegalDocuments,
  useAwards,
  useFleets,
  COMPANY_MEDIA_BUCKET,
  getLocalCompanyRows,
  saveLocalCompanyRows,
} from "@/hooks/useCompanyContent";

type FieldType = "text" | "textarea" | "number" | "image" | "images" | "select";

interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: { value: string; label: string }[];
  full?: boolean;
}

interface SectionDef {
  key: string;
  label: string;
  table: string;
  queryKey: string;
  titleField: string;
  fields: FieldDef[];
}

const SECTIONS: SectionDef[] = [
  {
    key: "affiliations",
    label: "Affiliations",
    table: "affiliations",
    queryKey: "affiliations",
    titleField: "name",
    fields: [
      { key: "logo_url", label: "Logo", type: "image" },
      { key: "name", label: "Organization Name", type: "text" },
      { key: "short_name", label: "Short Name (e.g. TAAN)", type: "text" },
      { key: "license_no", label: "Verification ID / Licence #", type: "text" },
      { key: "website_url", label: "Website URL", type: "text", placeholder: "https://..." },
      { key: "description", label: "Description", type: "textarea", full: true },
      { key: "sort_order", label: "Order", type: "number" },
    ],
  },
  {
    key: "sustainability_pillars",
    label: "Sustainability Pillars",
    table: "sustainability_pillars",
    queryKey: "sustainability_pillars",
    titleField: "title",
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "slug", label: "Slug", type: "text", placeholder: "leave-no-trace" },
      {
        key: "icon",
        label: "Icon",
        type: "select",
        options: [
          { value: "leaf", label: "Leaf" },
          { value: "trash", label: "Waste" },
          { value: "users", label: "People" },
          { value: "droplet", label: "Water / Plastic" },
          { value: "sprout", label: "Sprout" },
        ],
      },
      { key: "summary", label: "Summary", type: "text", full: true },
      { key: "body", label: "Body", type: "textarea", full: true },
      { key: "images", label: "Gallery Photos", type: "images", full: true },
      { key: "sort_order", label: "Order", type: "number" },
    ],
  },
  {
    key: "sustainability_metrics",
    label: "Sustainability Metrics",
    table: "sustainability_metrics",
    queryKey: "sustainability_metrics",
    titleField: "label",
    fields: [
      { key: "value", label: "Value (e.g. 100%)", type: "text" },
      { key: "label", label: "Label", type: "text" },
      { key: "sort_order", label: "Order", type: "number" },
    ],
  },
  {
    key: "legal_documents",
    label: "Legal Documents",
    table: "legal_documents",
    queryKey: "legal_documents",
    titleField: "title",
    fields: [
      { key: "image_url", label: "Certificate Image", type: "image" },
      { key: "title", label: "Document Title", type: "text" },
      {
        key: "category",
        label: "Category",
        type: "select",
        options: [
          { value: "registration", label: "Registration" },
          { value: "tax", label: "Tax Clearance" },
          { value: "licence", label: "Operating Licence" },
          { value: "certificate", label: "Certificate" },
        ],
      },
      { key: "issued_by", label: "Issued By", type: "text" },
      { key: "reference_no", label: "Reference / Registration No.", type: "text" },
      { key: "issue_year", label: "Issue Year", type: "text" },
      { key: "description", label: "Description", type: "textarea", full: true },
      { key: "sort_order", label: "Order", type: "number" },
    ],
  },
  {
    key: "awards",
    label: "Awards",
    table: "awards",
    queryKey: "awards",
    titleField: "title",
    fields: [
      { key: "badge_image_url", label: "Badge Image", type: "image" },
      { key: "title", label: "Award Title", type: "text" },
      { key: "year", label: "Year Awarded", type: "text" },
      { key: "organization", label: "Presenting Organization", type: "text" },
      { key: "description", label: "Description", type: "textarea", full: true },
      { key: "sort_order", label: "Order", type: "number" },
    ],
  },
  {
    key: "fleets",
    label: "Our Fleets",
    table: "fleets",
    queryKey: "fleets",
    titleField: "name",
    fields: [
      { key: "name", label: "Vehicle Name", type: "text" },
      {
        key: "category",
        label: "Category",
        type: "select",
        options: [
          { value: "ground", label: "Ground Transportation" },
          { value: "aerial", label: "Aerial Support" },
        ],
      },
      { key: "capacity", label: "Capacity", type: "text" },
      { key: "luggage_allowance", label: "Luggage Allowance", type: "text" },
      { key: "climate_control", label: "Climate Control", type: "text" },
      { key: "safety_equipment", label: "Safety Equipment", type: "text", full: true },
      { key: "description", label: "Description", type: "textarea", full: true },
      { key: "images", label: "Photo Gallery", type: "images", full: true },
      { key: "sort_order", label: "Order", type: "number" },
    ],
  },
];

type Row = Record<string, any>;

const emptyRow = (section: SectionDef): Row => {
  const row: Row = {};
  section.fields.forEach((f) => {
    row[f.key] =
      f.type === "images" ? [] : f.type === "number" ? 0 : f.type === "select" ? f.options?.[0]?.value ?? "" : "";
  });
  return row;
};

const inputCls = "bg-[#0a0a0f] border-white/10 text-white";
const labelCls = "text-[10px] uppercase tracking-wider text-gray-400";

const ManageCompanyPages = () => {
  const queryClient = useQueryClient();
  const [activeKey, setActiveKey] = useState(SECTIONS[0].key);
  const [drafts, setDrafts] = useState<Record<string, Row>>({});
  const [newRow, setNewRow] = useState<Row | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const section = useMemo(
    () => SECTIONS.find((s) => s.key === activeKey) ?? SECTIONS[0],
    [activeKey],
  );

  const affiliations = useAffiliations();
  const pillars = useSustainabilityPillars();
  const metrics = useSustainabilityMetrics();
  const legal = useLegalDocuments();
  const awards = useAwards();
  const fleets = useFleets();

  const queries: Record<string, { data?: any[]; isLoading: boolean }> = {
    affiliations,
    sustainability_pillars: pillars,
    sustainability_metrics: metrics,
    legal_documents: legal,
    awards,
    fleets,
  };

  const rows: Row[] = queries[section.key]?.data ?? [];
  const isLoading = queries[section.key]?.isLoading ?? false;

  useEffect(() => {
    const map: Record<string, Row> = {};
    rows.forEach((r) => {
      if (r?.id) map[r.id] = { ...r };
    });
    setDrafts(map);
    setNewRow(null);
  }, [activeKey, rows.length]);

  const readAsDataUrl = (file: File): Promise<string | null> =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });

  const uploadFile = async (file: File, key: string): Promise<string | null> => {
    setBusy(key);
    try {
      const path = `${section.table}/${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
      const { error } = await supabase.storage.from(COMPANY_MEDIA_BUCKET).upload(path, file, { upsert: false });
      if (error) {
        const localUrl = await readAsDataUrl(file);
        if (localUrl) {
          toast.warning("Stored image locally (Supabase storage offline)");
          return localUrl;
        }
        toast.error(`Upload failed: ${error.message}`);
        return null;
      }
      const { data } = supabase.storage.from(COMPANY_MEDIA_BUCKET).getPublicUrl(path);
      return data?.publicUrl ?? null;
    } catch {
      const localUrl = await readAsDataUrl(file);
      if (localUrl) {
        toast.warning("Stored image locally (Supabase storage offline)");
        return localUrl;
      }
      toast.error("Upload failed");
      return null;
    } finally {
      setBusy(null);
    }
  };

  const isFallbackId = (id?: string) =>
    !id || /^(f-|m\d+|a\d+|v\d+|local-)/.test(id);

  const save = async (row: Row) => {
    const title = row?.[section.titleField];
    if (!title) return toast.error(`${section.titleField.replace("_", " ")} is required`);

    const payload: Row = {};
    section.fields.forEach((f) => {
      const v = row?.[f.key];
      payload[f.key] =
        f.type === "number" ? Number(v) || 0 : f.type === "images" ? v ?? [] : v === "" ? null : v ?? null;
    });

    const currentRows = getLocalCompanyRows<Row>(section.table, rows);
    const localId = row?.id || `local-${Date.now()}`;
    const localEntry = { ...row, ...payload, id: localId };
    const nextLocal = row?.id
      ? currentRows.map((r) => (r.id === row.id ? localEntry : r))
      : [...currentRows, localEntry];
    saveLocalCompanyRows(section.table, nextLocal);
    queryClient.setQueryData([section.queryKey], nextLocal);

    try {
      if (row?.id && !isFallbackId(row.id)) {
        const { error } = await (supabase.from as any)(section.table).update(payload).eq("id", row.id);
        if (error) throw error;
        toast.success("Updated");
      } else {
        const { error } = await (supabase.from as any)(section.table).insert(payload);
        if (error) throw error;
        toast.success(row?.id ? "Saved to database" : "Added");
        setNewRow(null);
      }
      queryClient.invalidateQueries({ queryKey: [section.queryKey] });
    } catch (err: any) {
      toast.warning(`Saved locally (Supabase offline: ${err?.message || "network error"})`);
      if (!row?.id) setNewRow(null);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this entry? This cannot be undone.")) return;
    const currentRows = getLocalCompanyRows<Row>(section.table, rows);
    const nextLocal = currentRows.filter((r) => r.id !== id);
    saveLocalCompanyRows(section.table, nextLocal);
    queryClient.setQueryData([section.queryKey], nextLocal);

    if (isFallbackId(id)) {
      toast.success("Deleted locally");
      return;
    }

    try {
      const { error } = await (supabase.from as any)(section.table).delete().eq("id", id);
      if (error) throw error;
      toast.success("Deleted");
      queryClient.invalidateQueries({ queryKey: [section.queryKey] });
    } catch (err: any) {
      toast.warning(`Deleted locally (Supabase offline: ${err?.message || "network error"})`);
    }
  };

  const renderField = (f: FieldDef, row: Row, rowKey: string, onChange: (next: Row) => void) => {
    const value = row?.[f.key];
    const fieldKey = `${rowKey}-${f.key}`;

    if (f.type === "image") {
      return (
        <div key={f.key}>
          <Label className={labelCls}>{f.label}</Label>
          <div className="mt-1 h-20 w-20 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center overflow-hidden">
            {value ? (
              <img src={value} alt={f.label} className="max-h-full max-w-full object-contain" />
            ) : (
              <ImageIcon className="h-5 w-5 text-gray-600" />
            )}
          </div>
          <label className="mt-2 inline-flex items-center gap-1 text-[10px] text-accent cursor-pointer hover:underline">
            <Upload className="h-3 w-3" />
            {busy === fieldKey ? "Uploading..." : value ? "Replace" : "Upload"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const url = await uploadFile(file, fieldKey);
                if (url) onChange({ ...row, [f.key]: url });
              }}
            />
          </label>
          {value && (
            <button
              type="button"
              onClick={() => onChange({ ...row, [f.key]: null })}
              className="ml-3 text-[10px] text-red-400 hover:underline"
            >
              Remove
            </button>
          )}
        </div>
      );
    }

    if (f.type === "images") {
      const list: string[] = Array.isArray(value) ? value : [];
      return (
        <div key={f.key} className="md:col-span-2">
          <Label className={labelCls}>{f.label}</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {list.map((src, i) => (
              <div key={`${src}-${i}`} className="relative h-16 w-20 rounded-lg overflow-hidden border border-white/10">
                <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => onChange({ ...row, [f.key]: list.filter((_, j) => j !== i) })}
                  className="absolute top-0.5 right-0.5 h-5 w-5 rounded-full bg-black/70 text-white flex items-center justify-center"
                  aria-label="Remove photo"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            <label className="h-16 w-20 rounded-lg border border-dashed border-white/20 flex items-center justify-center cursor-pointer text-gray-500 hover:text-accent hover:border-accent/50">
              {busy === fieldKey ? "..." : <Plus className="h-4 w-4" />}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={async (e) => {
                  const files = Array.from(e.target.files ?? []);
                  if (!files.length) return;
                  const urls: string[] = [];
                  for (const file of files) {
                    const url = await uploadFile(file, fieldKey);
                    if (url) urls.push(url);
                  }
                  if (urls.length) onChange({ ...row, [f.key]: [...list, ...urls] });
                }}
              />
            </label>
          </div>
        </div>
      );
    }

    if (f.type === "select") {
      return (
        <div key={f.key}>
          <Label className={labelCls}>{f.label}</Label>
          <select
            value={value ?? ""}
            onChange={(e) => onChange({ ...row, [f.key]: e.target.value })}
            className="w-full rounded-md border border-white/10 bg-[#0a0a0f] text-white px-3 py-2 text-sm h-10"
          >
            {(f.options ?? []).map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      );
    }

    if (f.type === "textarea") {
      return (
        <div key={f.key} className="md:col-span-2">
          <Label className={labelCls}>{f.label}</Label>
          <Textarea
            value={value ?? ""}
            rows={3}
            placeholder={f.placeholder}
            onChange={(e) => onChange({ ...row, [f.key]: e.target.value })}
            className={inputCls}
          />
        </div>
      );
    }

    return (
      <div key={f.key} className={f.full ? "md:col-span-2" : undefined}>
        <Label className={labelCls}>{f.label}</Label>
        <Input
          type={f.type === "number" ? "number" : "text"}
          value={value ?? ""}
          placeholder={f.placeholder}
          onChange={(e) =>
            onChange({ ...row, [f.key]: f.type === "number" ? Number(e.target.value) || 0 : e.target.value })
          }
          className={inputCls}
        />
      </div>
    );
  };

  const renderCard = (row: Row, rowKey: string, onChange: (next: Row) => void) => (
    <div key={rowKey} className="rounded-xl bg-[#0a0a0f] border border-white/10 p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {section.fields.map((f) => renderField(f, row, rowKey, onChange))}
      </div>
      <div className="mt-4 flex gap-2">
        <Button size="sm" onClick={() => save(row)} className="bg-accent text-accent-foreground hover:bg-accent/90">
          <Save className="h-4 w-4 mr-1" /> Save
        </Button>
        {row?.id ? (
          <Button
            size="sm"
            onClick={() => remove(row.id)}
            className="bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/20"
          >
            <Trash2 className="h-4 w-4 mr-1" /> Delete
          </Button>
        ) : (
          <Button size="sm" variant="ghost" className="text-gray-400" onClick={() => setNewRow(null)}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            onClick={() => setActiveKey(s.key)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              activeKey === s.key
                ? "border-accent bg-accent text-accent-foreground"
                : "border-white/10 bg-[#0a0a0f] text-gray-400 hover:text-white"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          Records shown here come from the <span className="font-mono">{section.table}</span> table. If the table is
          empty, the public page falls back to curated default content.
        </p>
        {!newRow && (
          <Button
            size="sm"
            onClick={() => setNewRow(emptyRow(section))}
            className="bg-accent text-accent-foreground hover:bg-accent/90 shrink-0"
          >
            <Plus className="h-4 w-4 mr-1" /> Add
          </Button>
        )}
      </div>

      {newRow && renderCard(newRow, "new", setNewRow)}

      {isLoading ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : (
        <div className="space-y-4">
          {rows.map((r, i) => {
            const id = r?.id ?? `row-${i}`;
            const draft = drafts[id] ?? r;
            return renderCard(draft, id, (next) => setDrafts((p) => ({ ...p, [id]: next })));
          })}
        </div>
      )}
    </div>
  );
};

export default ManageCompanyPages;
