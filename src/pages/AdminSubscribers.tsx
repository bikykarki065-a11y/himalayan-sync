import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Mail, Download, RefreshCw } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";

interface Sub { id: string; email: string; created_at: string; }

const AdminSubscribers = () => {
  const [subs, setSubs] = useState<Sub[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSubs = async () => {
    setLoading(true);
    const { data } = await supabase.from("newsletter_subscribers").select("*").order("created_at", { ascending: false });
    setSubs((data || []) as Sub[]);
    setLoading(false);
  };

  useEffect(() => { fetchSubs(); }, []);

  const exportCSV = () => {
    const csv = "Email,Subscribed Date\n" + subs.map((s) => `${s.email},${new Date(s.created_at).toLocaleDateString()}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "subscribers.csv"; a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported!");
  };

  return (
    <AdminLayout
      title="Newsletter Subscribers"
      icon={<Mail className="h-5 w-5 text-accent" />}
      actions={
        <>
          <Button variant="outline" size="sm" onClick={fetchSubs} className="border-white/10 text-gray-300 hover:text-white gap-2 rounded-xl">
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
          <Button size="sm" onClick={exportCSV} className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2 rounded-xl">
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </>
      }
    >
      <div className="max-w-4xl mx-auto px-6 py-8">
        {loading ? (
          <p className="text-center text-gray-500 py-20">Loading...</p>
        ) : subs.length === 0 ? (
          <p className="text-center text-gray-500 py-20">No subscribers yet.</p>
        ) : (
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
            <div className="grid grid-cols-[1fr_auto] gap-4 px-6 py-3 border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
              <span>Email</span>
              <span>Date</span>
            </div>
            {subs.map((s) => (
              <div key={s.id} className="grid grid-cols-[1fr_auto] gap-4 px-6 py-3 border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                <span className="text-sm text-white">{s.email}</span>
                <span className="text-sm text-gray-500">{new Date(s.created_at).toLocaleDateString()}</span>
              </div>
            ))}
            <div className="px-6 py-3 bg-white/[0.02]">
              <p className="text-xs text-gray-500">{subs.length} total subscribers</p>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminSubscribers;
