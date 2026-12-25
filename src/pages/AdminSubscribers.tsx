import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Mail, Download, RefreshCw, Search, FileText, Globe, User } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";

export interface CombinedLead {
  id: string;
  type: "brochure" | "newsletter";
  full_name?: string;
  email: string;
  destination?: string;
  created_at: string;
}

const BROCHURE_LOG_KEY = "brochure_requests_log";
const NEWSLETTER_LOG_KEY = "hs_newsletter_subscribers";

const readBrochureLog = (): CombinedLead[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(BROCHURE_LOG_KEY) || "[]");
    return raw.map((item: any, idx: number) => ({
      id: `local-b-${idx}-${item.at}`,
      type: "brochure" as const,
      full_name: item.name || "Traveler",
      email: item.email,
      destination: item.destination || "Nepal",
      created_at: item.at || new Date().toISOString(),
    }));
  } catch {
    return [];
  }
};

const readNewsletterLog = (): CombinedLead[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(NEWSLETTER_LOG_KEY) || "[]");
    return raw.map((item: any, idx: number) => ({
      id: `local-n-${idx}-${item.created_at || item.at}`,
      type: "newsletter" as const,
      email: item.email || item,
      created_at: item.created_at || item.at || new Date().toISOString(),
    }));
  } catch {
    return [];
  }
};

const AdminSubscribers = () => {
  const [leads, setLeads] = useState<CombinedLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"all" | "brochure" | "newsletter">("all");
  const [countryFilter, setCountryFilter] = useState<string>("All");

  const fetchLeads = async () => {
    setLoading(true);
    let remoteBrochures: CombinedLead[] = [];
    let remoteNewsletters: CombinedLead[] = [];

    try {
      const { data: bData } = await (supabase.from as any)("brochure_requests")
        .select("*")
        .order("created_at", { ascending: false });
      if (bData && Array.isArray(bData)) {
        remoteBrochures = bData.map((b: any) => ({
          id: b.id || `b-${b.email}-${b.created_at}`,
          type: "brochure",
          full_name: b.full_name || "Traveler",
          email: b.email,
          destination: b.destination || "Nepal",
          created_at: b.created_at || new Date().toISOString(),
        }));
      }
    } catch { /* offline */ }

    try {
      const { data: nData } = await supabase
        .from("newsletter_subscribers")
        .select("*")
        .order("created_at", { ascending: false });
      if (nData && Array.isArray(nData)) {
        remoteNewsletters = nData.map((n: any) => ({
          id: n.id || `n-${n.email}-${n.created_at}`,
          type: "newsletter",
          email: n.email,
          created_at: n.created_at || new Date().toISOString(),
        }));
      }
    } catch { /* offline */ }

    const localBrochures = readBrochureLog();
    const localNewsletters = readNewsletterLog();

    const map = new Map<string, CombinedLead>();
    [...localBrochures, ...remoteBrochures, ...localNewsletters, ...remoteNewsletters].forEach((item) => {
      const key = `${item.type}-${item.email.toLowerCase()}-${new Date(item.created_at).getTime()}`;
      map.set(key, item);
    });

    const merged = Array.from(map.values()).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    setLeads(merged);
    setLoading(false);
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const exportCSV = () => {
    const headers = "Type,Name,Email,Destination,Date\n";
    const rows = filteredLeads
      .map(
        (l) =>
          `"${l.type === "brochure" ? "Brochure Request" : "Newsletter Subscriber"}","${l.full_name || "-"}","${l.email}","${l.destination || "-"}","${new Date(l.created_at).toLocaleString()}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `subscribers_and_brochure_leads.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported successfully!");
  };

  const filteredLeads = leads.filter((l) => {
    if (tab === "brochure" && l.type !== "brochure") return false;
    if (tab === "newsletter" && l.type !== "newsletter") return false;

    if (countryFilter !== "All") {
      if (l.type === "brochure") {
        if ((l.destination || "").toLowerCase() !== countryFilter.toLowerCase()) return false;
      }
    }

    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      l.email.toLowerCase().includes(q) ||
      (l.full_name || "").toLowerCase().includes(q) ||
      (l.destination || "").toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout
      title="Subscribers & Brochure Leads"
      icon={<Mail className="h-5 w-5 text-accent" />}
      actions={
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchLeads} className="border-white/10 text-gray-300 hover:text-white rounded-xl gap-2">
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
          <Button size="sm" onClick={exportCSV} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl gap-2">
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      }
    >
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Top bar controls */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setTab("all")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                tab === "all" ? "bg-accent text-accent-foreground shadow" : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              All Leads ({leads.length})
            </button>
            <button
              onClick={() => setTab("brochure")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                tab === "brochure" ? "bg-accent text-accent-foreground shadow" : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              Brochure Downloads ({leads.filter((l) => l.type === "brochure").length})
            </button>
            <button
              onClick={() => setTab("newsletter")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                tab === "newsletter" ? "bg-accent text-accent-foreground shadow" : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              Newsletter Signups ({leads.filter((l) => l.type === "newsletter").length})
            </button>
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by email or name…"
              className="pl-9 bg-[#111118] border-white/10 text-white rounded-xl text-xs"
            />
          </div>
        </div>

        {/* Country destination filters */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-3">
          <span className="text-xs text-gray-400 mr-2 flex items-center gap-1">
            <Globe className="h-3.5 w-3.5 text-accent" /> Destination:
          </span>
          {["All", "Nepal", "Bhutan", "Tibet", "India"].map((c) => (
            <button
              key={c}
              onClick={() => setCountryFilter(c)}
              className={`px-3 py-1 rounded-lg text-xs transition-all ${
                countryFilter === c
                  ? "bg-primary/20 text-primary border border-primary/30 font-bold"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-center text-gray-500 py-20">Loading leads…</p>
        ) : filteredLeads.length === 0 ? (
          <div className="text-center py-20 bg-[#111118] border border-white/5 rounded-2xl">
            <Mail className="h-12 w-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-300 font-semibold">No subscriber or brochure leads found</p>
            <p className="text-xs text-gray-500 mt-1">
              Submissions from the brochure request modal and newsletter form will appear here.
            </p>
          </div>
        ) : (
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden shadow-lg">
            <div className="grid grid-cols-[100px_1fr_1.5fr_120px_140px] gap-4 px-6 py-3 border-b border-white/10 text-[11px] font-bold uppercase tracking-wider text-gray-400 bg-white/[0.02]">
              <span>Type</span>
              <span>Name</span>
              <span>Email</span>
              <span>Destination</span>
              <span>Submitted Date</span>
            </div>
            {filteredLeads.map((l) => (
              <div
                key={l.id}
                className="grid grid-cols-[100px_1fr_1.5fr_120px_140px] items-center gap-4 px-6 py-3.5 border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors text-xs"
              >
                <div>
                  <Badge
                    className={`text-[10px] ${
                      l.type === "brochure"
                        ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                        : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                    }`}
                  >
                    {l.type === "brochure" ? "Brochure" : "Newsletter"}
                  </Badge>
                </div>
                <div className="text-white font-medium truncate flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                  {l.full_name || "Subscriber"}
                </div>
                <div className="text-gray-300 font-mono truncate">{l.email}</div>
                <div>
                  {l.destination ? (
                    <span className="text-accent font-medium px-2 py-0.5 rounded bg-accent/10 border border-accent/20">
                      {l.destination}
                    </span>
                  ) : (
                    <span className="text-gray-500">—</span>
                  )}
                </div>
                <div className="text-gray-400 text-[11px]">
                  {new Date(l.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              </div>
            ))}
            <div className="px-6 py-3 bg-white/[0.02] flex items-center justify-between">
              <p className="text-xs text-gray-500">{filteredLeads.length} leads matching filters</p>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminSubscribers;
