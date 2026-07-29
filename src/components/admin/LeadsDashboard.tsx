import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Database, Eye, EyeOff, Download, HardDrive, Mail, Phone, Loader2,
} from "lucide-react";

type Subscriber = { id: string; email: string; created_at: string };
type Booking = { id: string; full_name?: string; email?: string; phone?: string; trip_name?: string; notes?: string; created_at: string };

const toCSV = (rows: Record<string, any>[]) => {
  if (rows.length === 0) return "";
  const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
};

const download = (filename: string, content: string) => {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
};

const LeadsDashboard = () => {
  const [showTable, setShowTable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [subs, setSubs] = useState<Subscriber[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [offlineData, setOfflineData] = useState<string>("");

  const loadLeads = async () => {
    setLoading(true);
    try {
      const [s, b] = await Promise.all([
        (supabase.from as any)("newsletter_subscribers").select("*").order("created_at", { ascending: false }),
        (supabase.from as any)("bookings").select("*").order("created_at", { ascending: false }).limit(200),
      ]);
      setSubs((s.data as Subscriber[]) ?? []);
      setBookings((b.data as Booking[]) ?? []);
      setShowTable(true);
    } catch (e: any) {
      toast.error("Failed to load leads");
    } finally {
      setLoading(false);
    }
  };

  const toggleTable = () => {
    if (showTable) setShowTable(false);
    else loadLeads();
  };

  const loadOffline = () => {
    const keys = ["bookings_cache", "bank_credentials", "founder_profile", "brochure_leads"];
    const dump: Record<string, any> = {};
    keys.forEach((k) => {
      const raw = localStorage.getItem(k);
      if (raw) {
        try { dump[k] = JSON.parse(raw); } catch { dump[k] = raw; }
      }
    });
    const str = JSON.stringify(dump, null, 2);
    setOfflineData(str);
    console.log("[Offline Cache Dump]", dump);
    toast.success(`Loaded ${Object.keys(dump).length} cached entries`);
  };

  const exportCSV = async () => {
    let s = subs, b = bookings;
    if (s.length === 0 && b.length === 0) {
      const [sr, br] = await Promise.all([
        (supabase.from as any)("newsletter_subscribers").select("*"),
        (supabase.from as any)("bookings").select("*"),
      ]);
      s = (sr.data as Subscriber[]) ?? []; b = (br.data as Booking[]) ?? [];
    }
    download("subscribers.csv", toCSV(s));
    download("bookings.csv", toCSV(b));
    toast.success("CSV files downloaded");
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
          <Database className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-white">Data Storage & Lead Management</h2>
          <p className="text-xs text-gray-500">Subscribers, callbacks, offline cache, and CSV export.</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <Button onClick={toggleTable} disabled={loading}
          className="h-auto py-4 flex-col gap-2 bg-[#0a0a0f] border border-white/10 hover:bg-white/5 text-white rounded-xl">
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : showTable ? <EyeOff className="h-5 w-5 text-accent" /> : <Eye className="h-5 w-5 text-accent" />}
          <span className="text-sm font-semibold">{showTable ? "Hide" : "View"} Leads Table</span>
        </Button>
        <Button onClick={loadOffline}
          className="h-auto py-4 flex-col gap-2 bg-[#0a0a0f] border border-white/10 hover:bg-white/5 text-white rounded-xl">
          <HardDrive className="h-5 w-5 text-accent" />
          <span className="text-sm font-semibold">Load Offline Cache</span>
        </Button>
        <Button onClick={exportCSV}
          className="h-auto py-4 flex-col gap-2 bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
          <Download className="h-5 w-5" />
          <span className="text-sm font-semibold">Export to CSV</span>
        </Button>
      </div>

      {showTable && (
        <div className="mt-6 grid lg:grid-cols-2 gap-5">
          <div className="rounded-xl border border-white/10 bg-[#0a0a0f] p-4">
            <div className="flex items-center gap-2 text-white text-sm font-semibold mb-3">
              <Mail className="h-4 w-4 text-accent" /> Newsletter Subscribers ({subs.length})
            </div>
            <div className="max-h-72 overflow-auto space-y-1.5 text-xs">
              {subs.length === 0 ? <p className="text-gray-500">No subscribers yet.</p> :
                subs.map((s) => (
                  <div key={s.id} className="flex justify-between text-gray-300 border-b border-white/5 py-1.5">
                    <span className="truncate">{s.email}</span>
                    <span className="text-gray-500 text-[10px]">{new Date(s.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0a0a0f] p-4">
            <div className="flex items-center gap-2 text-white text-sm font-semibold mb-3">
              <Phone className="h-4 w-4 text-accent" /> Booking & Callback Requests ({bookings.length})
            </div>
            <div className="max-h-72 overflow-auto space-y-2 text-xs">
              {bookings.length === 0 ? <p className="text-gray-500">No bookings yet.</p> :
                bookings.map((b) => (
                  <div key={b.id} className="border-b border-white/5 pb-2">
                    <p className="text-gray-200 font-medium">{b.full_name || b.email || "Anonymous"}</p>
                    <p className="text-gray-500">{b.trip_name} · {b.phone}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {offlineData && (
        <pre className="mt-5 max-h-64 overflow-auto rounded-xl border border-white/10 bg-[#0a0a0f] p-4 text-[11px] text-emerald-300 font-mono">
{offlineData}
        </pre>
      )}
    </div>
  );
};

export default LeadsDashboard;
