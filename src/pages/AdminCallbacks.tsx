import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PhoneCall, Download, RefreshCw, Search, MessageCircle, Mail, Clock, CheckCircle2 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { format } from "date-fns";

export interface CallbackRequest {
  id: string;
  name: string;
  phone: string;
  email?: string;
  preferred_time?: string;
  interest_trek?: string;
  message?: string;
  status: string;
  created_at: string;
}

const STORAGE_KEY = "hs_callback_requests";

const loadCallbacks = (): CallbackRequest[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  try {
    const rawExp = localStorage.getItem("expert_inquiries");
    if (rawExp) {
      const parsed = JSON.parse(rawExp);
      return parsed.map((item: any, idx: number) => ({
        id: `exp-${idx}-${item.at}`,
        name: item.name || "Inquirer",
        phone: item.phone || "+977 980-8775138",
        email: item.email,
        message: item.message,
        status: "Pending Callback",
        created_at: item.at || new Date().toISOString(),
      }));
    }
  } catch {}
  return [];
};

const saveCallbacks = (items: CallbackRequest[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
};

const AdminCallbacks = () => {
  const [callbacks, setCallbacks] = useState<CallbackRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchCallbacks = async () => {
    setLoading(true);
    let remote: CallbackRequest[] = [];
    try {
      const { data } = await supabase.from("callback_requests" as any).select("*").order("created_at", { ascending: false });
      if (data && data.length > 0) remote = data as unknown as CallbackRequest[];
    } catch {}

    const local = loadCallbacks();
    const map = new Map<string, CallbackRequest>();
    local.forEach((c) => map.set(c.id || c.email || c.name, c));
    remote.forEach((c) => map.set(c.id || c.email || c.name, c));
    const merged = Array.from(map.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    setCallbacks(merged);
    saveCallbacks(merged);
    setLoading(false);
  };

  useEffect(() => {
    fetchCallbacks();
  }, []);

  const updateStatus = async (id: string, newStatus: string) => {
    const updated = callbacks.map((c) => (c.id === id ? { ...c, status: newStatus } : c));
    setCallbacks(updated);
    saveCallbacks(updated);
    try {
      await supabase.from("callback_requests" as any).update({ status: newStatus }).eq("id", id);
    } catch {}
    toast.success(`Callback marked as ${newStatus}`);
  };

  const exportCSV = () => {
    const headers = "ID,Name,Phone,Email,Preferred Time,Trek Interest,Message,Status,Created At\n";
    const rows = callbacks.map((c) =>
      `"${c.id}","${c.name}","${c.phone}","${c.email || ""}","${c.preferred_time || ""}","${c.interest_trek || ""}","${c.message || ""}","${c.status}","${c.created_at}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "callback_requests.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported!");
  };

  const filtered = callbacks.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q) ||
      (c.interest_trek || "").toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout
      title="Callbacks & Inquiries"
      icon={<PhoneCall className="h-5 w-5 text-accent" />}
      actions={
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchCallbacks} className="border-white/10 text-gray-300 hover:text-white rounded-xl gap-2">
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
              placeholder="Search by name, phone, email, trek…"
              className="pl-9 bg-[#111118] border-white/10 text-white rounded-xl"
            />
          </div>
          <p className="text-xs text-gray-500">{filtered.length} Callback Requests</p>
        </div>

        {loading ? (
          <p className="text-center text-gray-500 py-20">Loading callback inquiries…</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-[#111118] border border-white/5 rounded-2xl">
            <PhoneCall className="h-12 w-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-300 font-semibold">No callback requests found</p>
            <p className="text-xs text-gray-500 mt-1">Submissions from "Talk to a real Himalayan expert" will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((c) => (
              <div key={c.id} className="bg-[#111118] border border-white/10 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-gray-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {format(new Date(c.created_at || Date.now()), "PP p")}
                    </span>
                    <Badge className={`text-[10px] ${c.status === "Completed" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : "bg-amber-500/15 text-amber-400 border-amber-500/30"}`}>
                      {c.status}
                    </Badge>
                  </div>

                  <div>
                    <h3 className="font-bold text-white text-base">{c.name}</h3>
                    <p className="text-xs text-emerald-400 font-mono mt-0.5">{c.phone}</p>
                    {c.email && (
                      <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                        <Mail className="h-3 w-3 text-accent" /> {c.email}
                      </p>
                    )}
                  </div>

                  <div className="bg-[#0a0a0f] p-3 rounded-xl border border-white/5 text-xs space-y-1">
                    {c.preferred_time && (
                      <div><span className="text-gray-500">Preferred Time:</span> <span className="text-accent">{c.preferred_time}</span></div>
                    )}
                    {c.interest_trek && (
                      <div><span className="text-gray-500">Interested In:</span> <strong className="text-white">{c.interest_trek}</strong></div>
                    )}
                    {c.message && (
                      <p className="text-gray-300 italic pt-1 border-t border-white/5 text-[11px]">
                        "{c.message}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <a
                    href={`https://wa.me/${c.phone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> Call / WhatsApp
                  </a>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateStatus(c.id, c.status === "Completed" ? "Pending Callback" : "Completed")}
                    className="h-7 text-xs border-white/10 bg-transparent hover:bg-white/5 text-gray-300 gap-1"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> {c.status === "Completed" ? "Mark Pending" : "Mark Done"}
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

export default AdminCallbacks;
