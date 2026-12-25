import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Sliders, Download, RefreshCw, Search, MessageCircle, Mail, Calendar, User, DollarSign } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { format } from "date-fns";

export interface TripCustomization {
  id: string;
  reference?: string;
  name: string;
  email: string;
  whatsapp: string;
  destination: string;
  travel_style: string;
  target_date: string;
  duration: string;
  group_type: string;
  budget_tier: string;
  fitness_level: string;
  special_notes?: string;
  status: string;
  created_at: string;
}

const STORAGE_KEY = "hs_trip_customizations";

const loadCustomizations = (): TripCustomization[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
};

const saveCustomizations = (items: TripCustomization[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
};

const AdminCustomizations = () => {
  const [items, setItems] = useState<TripCustomization[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchCustomizations = async () => {
    setLoading(true);
    let remote: TripCustomization[] = [];

    try {
      const { data: cData } = await (supabase.from as any)("custom_trip_inquiries").select("*").order("created_at", { ascending: false });
      if (cData && Array.isArray(cData)) {
        const mapped = cData.map((row: any) => ({
          id: row.id || `inq-${row.created_at}`,
          reference: row.reference || `HST-CUST-${(row.id || "0000").slice(-4)}`,
          name: row.full_name || row.name || "Traveler",
          email: row.email,
          whatsapp: row.phone_number || row.whatsapp || "—",
          destination: row.destination || "Nepal",
          travel_style: row.travel_style || "Trekking",
          target_date: row.arrival_date || row.target_date || "Flexible",
          duration: row.duration_preference || row.duration || "10 Days",
          group_type: row.companion_type || row.group_type || "Private Group",
          budget_tier: row.budget_tier || "Standard",
          fitness_level: row.fitness_level || "Moderate",
          special_notes: row.notes || row.special_notes || "",
          status: row.status || "New Inquiry",
          created_at: row.created_at || new Date().toISOString(),
        }));
        remote = [...remote, ...mapped];
      }
    } catch {}

    try {
      const { data: tData } = await (supabase.from as any)("trip_customizations").select("*").order("created_at", { ascending: false });
      if (tData && Array.isArray(tData)) {
        remote = [...remote, ...(tData as unknown as TripCustomization[])];
      }
    } catch {}

    const local = loadCustomizations();
    const map = new Map<string, TripCustomization>();
    local.forEach((c) => map.set(c.id || c.email, c));
    remote.forEach((c) => map.set(c.id || c.email, c));
    const merged = Array.from(map.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    setItems(merged);
    saveCustomizations(merged);
    setLoading(false);
  };

  useEffect(() => {
    fetchCustomizations();
  }, []);

  const updateStatus = async (id: string, newStatus: string) => {
    const updated = items.map((c) => (c.id === id ? { ...c, status: newStatus } : c));
    setItems(updated);
    saveCustomizations(updated);
    try {
      await supabase.from("trip_customizations" as any).update({ status: newStatus }).eq("id", id);
    } catch {}
    toast.success(`Customization marked as ${newStatus}`);
  };

  const exportCSV = () => {
    const headers = "Reference,Name,Email,WhatsApp,Destination,Style,Target Date,Duration,Group,Budget,Fitness,Status,Created At\n";
    const rows = items.map((c) =>
      `"${c.reference || c.id}","${c.name}","${c.email}","${c.whatsapp}","${c.destination}","${c.travel_style}","${c.target_date}","${c.duration}","${c.group_type}","${c.budget_tier}","${c.fitness_level}","${c.status}","${c.created_at}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "customized_trips.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported successfully");
  };

  const filtered = items.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.destination.toLowerCase().includes(q) ||
      (c.reference || "").toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout
      title="Trip Customizations"
      icon={<Sliders className="h-5 w-5 text-accent" />}
      actions={
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchCustomizations} className="border-white/10 text-gray-300 hover:text-white rounded-xl gap-2">
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
          <Button size="sm" onClick={exportCSV} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl gap-2">
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      }
    >
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative max-w-sm w-full">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, destination…"
              className="pl-9 bg-[#111118] border-white/10 text-white rounded-xl"
            />
          </div>
          <p className="text-xs text-gray-500">{filtered.length} Customization Submissions</p>
        </div>

        {loading ? (
          <p className="text-center text-gray-500 py-20">Loading trip customizations…</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-[#111118] border border-white/5 rounded-2xl">
            <Sliders className="h-12 w-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-300 font-semibold">No customization requests found</p>
            <p className="text-xs text-gray-500 mt-1">Submissions from the 3-Step Customize Your Trip form will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((c) => (
              <div key={c.id} className="bg-[#111118] border border-white/10 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-accent">{c.reference || `#${c.id.slice(0, 8)}`}</span>
                    <Badge className={`text-[10px] ${c.status === "New Inquiry" ? "bg-amber-500/15 text-amber-400 border-amber-500/30" : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"}`}>
                      {c.status}
                    </Badge>
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">{c.name}</h3>
                    <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-0.5">
                      <Mail className="h-3 w-3 text-accent" /> {c.email}
                    </p>
                    <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-0.5">
                      <MessageCircle className="h-3 w-3 text-emerald-400" /> {c.whatsapp}
                    </p>
                  </div>

                  <div className="bg-[#0a0a0f] p-3 rounded-xl border border-white/5 text-xs space-y-1.5">
                    <div><span className="text-gray-500">Destination:</span> <strong className="text-white">{c.destination}</strong></div>
                    <div><span className="text-gray-500">Style:</span> <span className="text-gray-300">{c.travel_style}</span></div>
                    <div><span className="text-gray-500">Target Date:</span> <span className="text-accent">{c.target_date}</span></div>
                    <div><span className="text-gray-500">Duration:</span> <span className="text-gray-300">{c.duration}</span></div>
                    <div><span className="text-gray-500">Group &amp; Budget:</span> <span className="text-gray-300">{c.group_type} · {c.budget_tier}</span></div>
                    <div><span className="text-gray-500">Fitness Level:</span> <span className="text-gray-300">{c.fitness_level}</span></div>
                    {c.special_notes && (
                      <div className="pt-1.5 text-gray-400 italic text-[11px] border-t border-white/5">
                        "{c.special_notes}"
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <a
                    href={`https://wa.me/${c.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> Reply WhatsApp
                  </a>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateStatus(c.id, c.status === "New Inquiry" ? "In Contact" : "New Inquiry")}
                    className="h-7 text-xs border-white/10 bg-transparent hover:bg-white/5 text-gray-300"
                  >
                    Toggle Status
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCustomizations;
