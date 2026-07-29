import { useEffect, useMemo, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import {
  Receipt, CheckCircle2, XCircle, Loader2, ExternalLink, RefreshCw,
  FileText, ImageIcon, Clock, Search, Download, CheckCheck, Ban,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface PendingBooking {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  trek_name: string;
  trek_price_usd: number;
  trek_price_npr: number;
  travel_date: string | null;
  travelers: string;
  payment_method: string;
  status: string;
  created_at: string;
  receipt_url: string | null;
  receipt_uploaded_at: string | null;
}

type TabKey = "all" | "awaiting_review" | "pending" | "paid" | "rejected";

const statusBadge: Record<string, string> = {
  pending: "bg-amber-400/15 text-amber-500 border-amber-400/30",
  awaiting_review: "bg-accent/15 text-accent border-accent/30",
  paid: "bg-green-500/15 text-green-600 border-green-500/30",
  rejected: "bg-red-400/15 text-red-500 border-red-400/30",
};

const tabLabels: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "awaiting_review", label: "To review" },
  { key: "pending", label: "Awaiting receipt" },
  { key: "paid", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

const AdminPayments = () => {
  const [bookings, setBookings] = useState<PendingBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewIsPdf, setPreviewIsPdf] = useState(false);
  const [rejecting, setRejecting] = useState<PendingBooking | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [tab, setTab] = useState<TabKey>("awaiting_review");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const fetchBookings = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .in("status", ["pending", "awaiting_review", "paid", "rejected"])
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setBookings((data as unknown as PendingBooking[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchBookings();
    const channel = supabase
      .channel("admin-payments")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings" },
        fetchBookings
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const openReceipt = async (b: PendingBooking) => {
    if (!b.receipt_url) return;
    const { data, error } = await supabase.storage
      .from("receipts")
      .createSignedUrl(b.receipt_url, 60 * 10);
    if (error || !data?.signedUrl) {
      toast.error("Couldn't load receipt");
      return;
    }
    setPreviewIsPdf(/\.pdf$/i.test(b.receipt_url));
    setPreviewUrl(data.signedUrl);
  };

  const approve = async (b: PendingBooking) => {
    setBusyId(b.id);
    const { data: userRes } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("bookings")
      .update({
        status: "paid",
        approved_at: new Date().toISOString(),
        approved_by: userRes.user?.id ?? null,
      } as never)
      .eq("id", b.id);
    setBusyId(null);
    if (error) return toast.error(error.message);
    toast.success(`${b.customer_name}'s booking approved`);
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(b.id);
      return next;
    });
    fetchBookings();
  };

  const reject = async () => {
    if (!rejecting) return;
    setBusyId(rejecting.id);
    const { error } = await supabase
      .from("bookings")
      .update({
        status: "rejected",
        rejection_reason: rejectReason || "Receipt could not be verified",
      } as never)
      .eq("id", rejecting.id);
    setBusyId(null);
    if (error) return toast.error(error.message);
    toast.success("Booking rejected");
    setRejecting(null);
    setRejectReason("");
    fetchBookings();
  };

  const bulkApprove = async () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    setBulkBusy(true);
    const { data: userRes } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("bookings")
      .update({
        status: "paid",
        approved_at: new Date().toISOString(),
        approved_by: userRes.user?.id ?? null,
      } as never)
      .in("id", ids);
    setBulkBusy(false);
    if (error) return toast.error(error.message);
    toast.success(`${ids.length} booking(s) approved`);
    setSelected(new Set());
    fetchBookings();
  };

  const counts = useMemo(() => ({
    all: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    awaiting_review: bookings.filter((b) => b.status === "awaiting_review").length,
    paid: bookings.filter((b) => b.status === "paid").length,
    rejected: bookings.filter((b) => b.status === "rejected").length,
  }), [bookings]);

  const filtered = useMemo(() => {
    let arr = bookings;
    if (tab !== "all") arr = arr.filter((b) => b.status === tab);
    if (search.trim()) {
      const q = search.toLowerCase();
      arr = arr.filter((b) =>
        b.customer_name.toLowerCase().includes(q) ||
        b.customer_email.toLowerCase().includes(q) ||
        b.trek_name.toLowerCase().includes(q) ||
        b.id.toLowerCase().startsWith(q)
      );
    }
    return arr;
  }, [bookings, tab, search]);

  // Bulk-eligible = filtered + has receipt + not already paid
  const bulkEligible = useMemo(
    () => filtered.filter((b) => b.receipt_url && b.status !== "paid"),
    [filtered]
  );

  const toggleAll = () => {
    if (selected.size === bulkEligible.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(bulkEligible.map((b) => b.id)));
    }
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const exportCsv = () => {
    if (filtered.length === 0) {
      toast.info("Nothing to export in current view");
      return;
    }
    const headers = [
      "id", "status", "customer_name", "customer_email", "customer_phone",
      "trek_name", "travelers", "travel_date", "price_usd", "price_npr",
      "payment_method", "receipt_uploaded_at", "created_at",
    ];
    const escape = (v: unknown) => {
      const s = v === null || v === undefined ? "" : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = filtered.map((b) => [
      b.id, b.status, b.customer_name, b.customer_email, b.customer_phone,
      b.trek_name, b.travelers, b.travel_date, b.trek_price_usd, b.trek_price_npr,
      b.payment_method, b.receipt_uploaded_at, b.created_at,
    ].map(escape).join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payments-${tab}-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} row(s)`);
  };

  return (
    <AdminLayout
      title="Payment Requests"
      icon={<Receipt className="h-5 w-5" />}
      actions={
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCsv} className="gap-2">
            <Download className="h-4 w-4" /> Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={fetchBookings} className="gap-2">
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        </div>
      }
    >
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard label="Awaiting receipt" value={counts.pending} icon={Clock} tone="amber" />
        <StatCard label="To review" value={counts.awaiting_review} icon={FileText} tone="accent" />
        <StatCard label="Approved" value={counts.paid} icon={CheckCircle2} tone="green" />
        <StatCard label="Rejected" value={counts.rejected} icon={XCircle} tone="red" />
      </div>

      {/* Filters: tabs + search */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="flex gap-1 bg-muted/40 rounded-xl p-1 overflow-x-auto">
          {tabLabels.map((t) => {
            const active = tab === t.key;
            const c = t.key === "all" ? counts.all : counts[t.key];
            return (
              <button
                key={t.key}
                onClick={() => { setTab(t.key); setSelected(new Set()); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label} <span className={`ml-1 ${active ? "text-accent" : ""}`}>{c}</span>
              </button>
            );
          })}
        </div>
        <div className="relative flex-1 max-w-xs">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, trek, ref…"
            className="pl-9"
          />
        </div>
      </div>

      {/* Bulk action bar */}
      {bulkEligible.length > 0 && (
        <div className="flex items-center justify-between gap-3 mb-3 px-4 py-2.5 rounded-xl border border-border bg-muted/30">
          <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
            <Checkbox
              checked={selected.size === bulkEligible.length && bulkEligible.length > 0}
              onCheckedChange={toggleAll}
            />
            {selected.size > 0
              ? `${selected.size} of ${bulkEligible.length} selected`
              : `Select all ${bulkEligible.length} with receipt`}
          </label>
          {selected.size > 0 && (
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())} className="gap-1 text-muted-foreground">
                <Ban className="h-3.5 w-3.5" /> Clear
              </Button>
              <Button
                size="sm"
                onClick={bulkApprove}
                disabled={bulkBusy}
                className="bg-green-600 hover:bg-green-700 text-white gap-1"
              >
                {bulkBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCheck className="h-4 w-4" />}
                Approve {selected.size}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-2xl">
          <Receipt className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="font-display text-lg text-foreground">Nothing here</p>
          <p className="font-body text-sm text-muted-foreground mt-1">
            {search ? "No bookings match your search." : "No bookings in this status yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => {
            const isSelectable = !!b.receipt_url && b.status !== "paid";
            return (
              <div
                key={b.id}
                className={`rounded-2xl border bg-card p-5 transition-colors ${
                  selected.has(b.id) ? "border-accent ring-1 ring-accent/30" : "border-border hover:border-accent/40"
                }`}
              >
                <div className="flex flex-wrap items-start gap-4">
                  {isSelectable && (
                    <div className="pt-1">
                      <Checkbox
                        checked={selected.has(b.id)}
                        onCheckedChange={() => toggleOne(b.id)}
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-[260px]">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-display text-base font-bold text-foreground">{b.customer_name}</h3>
                      <Badge variant="outline" className={statusBadge[b.status] || ""}>
                        {b.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="font-body text-xs text-muted-foreground">
                      {b.customer_email} · {b.customer_phone}
                    </p>
                    <p className="font-body text-sm text-foreground mt-2">{b.trek_name}</p>
                    <p className="font-body text-xs text-muted-foreground mt-0.5">
                      {b.travelers} traveler(s) ·{" "}
                      {b.travel_date ? format(new Date(b.travel_date), "PPP") : "Flexible"}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground mt-2">
                      Ref: {b.id.slice(0, 8).toUpperCase()} · ${b.trek_price_usd} · NPR {b.trek_price_npr.toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-col items-stretch gap-2 min-w-[200px]">
                    {b.receipt_url ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openReceipt(b)}
                        className="gap-2"
                      >
                        <ImageIcon className="h-4 w-4" /> View receipt
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    ) : (
                      <p className="text-xs text-muted-foreground italic text-center py-2">
                        No receipt uploaded yet
                      </p>
                    )}

                    {b.status !== "paid" && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => approve(b)}
                          disabled={busyId === b.id || !b.receipt_url}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white gap-1"
                        >
                          {busyId === b.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setRejecting(b)}
                          disabled={busyId === b.id}
                          className="flex-1 border-red-400/40 text-red-500 hover:bg-red-500/10 gap-1"
                        >
                          <XCircle className="h-4 w-4" /> Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Receipt preview */}
      <Dialog open={!!previewUrl} onOpenChange={(o) => !o && setPreviewUrl(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Receipt preview</DialogTitle>
          </DialogHeader>
          {previewUrl && (
            previewIsPdf ? (
              <iframe src={previewUrl} className="w-full h-[70vh] rounded-lg border" title="Receipt PDF" />
            ) : (
              <img src={previewUrl} alt="Receipt" className="w-full max-h-[70vh] object-contain rounded-lg border" />
            )
          )}
          {previewUrl && (
            <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-accent underline inline-flex items-center gap-1">
              Open in new tab <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject reason */}
      <Dialog open={!!rejecting} onOpenChange={(o) => !o && setRejecting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject this payment?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {rejecting?.customer_name} will see this reason. They can re-upload a new receipt.
          </p>
          <Textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Receipt is unreadable, amount doesn't match…"
            rows={3}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setRejecting(null)}>Cancel</Button>
            <Button onClick={reject} className="bg-red-600 hover:bg-red-700 text-white">
              Reject booking
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

const StatCard = ({
  label, value, icon: Icon, tone,
}: { label: string; value: number; icon: React.ElementType; tone: "amber" | "accent" | "red" | "green" }) => {
  const tones = {
    amber: "border-amber-400/30 text-amber-500",
    accent: "border-accent/30 text-accent",
    red: "border-red-400/30 text-red-500",
    green: "border-green-500/30 text-green-600",
  };
  return (
    <div className={`rounded-2xl border bg-card p-4 ${tones[tone]}`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className="h-4 w-4" />
        <span className="font-body text-xs uppercase tracking-wider">{label}</span>
      </div>
      <p className="font-display text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
};

export default AdminPayments;
