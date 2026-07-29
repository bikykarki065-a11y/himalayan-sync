import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  RefreshCw, ClipboardList, MoreVertical, Eye, CheckCircle2, Archive, Search, MessageCircle, Mail,
} from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import AdminLayout from "@/components/AdminLayout";
import { format } from "date-fns";

interface Booking {
  id: string;
  reference: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  trek_name: string;
  trek_price_usd: number | null;
  trek_price_npr: number | null;
  travel_date: string | null;
  travelers: string | null;
  special_requests: string | null;
  payment_method: string | null;
  status: string;
  payment_status: string | null;
  created_at: string;
}

const statusTone: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  confirmed: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  paid: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  cancelled: "bg-gray-500/15 text-gray-400 border-gray-500/30",
  archived: "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

const paymentTone: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  partial: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  paid: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  refunded: "bg-gray-500/15 text-gray-400 border-gray-500/30",
};

const fmtRef = (b: Booking) =>
  b.reference || `HST-${new Date(b.created_at).getFullYear()}-${b.id.slice(0, 4).toUpperCase()}`;

const fmtPayment = (s: string | null) => {
  if (!s || s === "pending") return "Pending";
  if (s === "partial") return "Partial Deposit";
  if (s === "paid") return "Fully Paid";
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const AdminBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<Booking | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error("Failed to load bookings");
    else setBookings((data || []) as unknown as Booking[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchBookings();
    const channel = supabase
      .channel("admin-bookings-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings" },
        fetchBookings,
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const updateStatus = async (id: string, patch: Partial<Booking>) => {
    const { error } = await supabase.from("bookings").update(patch as never).eq("id", id);
    if (error) toast.error("Update failed: " + error.message);
    else toast.success("Booking updated");
  };

  const filtered = useMemo(() => {
    if (!search.trim()) return bookings;
    const q = search.toLowerCase();
    return bookings.filter((b) =>
      b.customer_name.toLowerCase().includes(q) ||
      b.customer_email.toLowerCase().includes(q) ||
      b.trek_name.toLowerCase().includes(q) ||
      fmtRef(b).toLowerCase().includes(q),
    );
  }, [bookings, search]);

  const waLink = (phone: string | null) =>
    phone ? `https://wa.me/${phone.replace(/\D/g, "")}` : "#";

  return (
    <AdminLayout
      title="Bookings / Orders"
      icon={<ClipboardList className="h-5 w-5 text-accent" />}
      actions={
        <Button variant="outline" size="sm" onClick={fetchBookings} className="border-white/10 text-gray-300 hover:text-white gap-2 rounded-xl">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      }
    >
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative max-w-sm w-full">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by reference, name, email, trek…"
              className="pl-9 bg-white/5 border-white/10 text-white rounded-xl"
            />
          </div>
          <div className="text-xs text-gray-500">
            {filtered.length} of {bookings.length} bookings
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
          {loading ? (
            <p className="text-center text-gray-500 py-20">Loading bookings…</p>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <ClipboardList className="h-12 w-12 mx-auto text-gray-600 mb-3" />
              <p className="text-gray-300 font-semibold">No bookings yet</p>
              <p className="text-xs text-gray-500 mt-1">New customer bookings will appear here in real time.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="text-gray-400 text-xs uppercase tracking-wider">Booking Ref</TableHead>
                    <TableHead className="text-gray-400 text-xs uppercase tracking-wider">Customer</TableHead>
                    <TableHead className="text-gray-400 text-xs uppercase tracking-wider">Adventure</TableHead>
                    <TableHead className="text-gray-400 text-xs uppercase tracking-wider">Departure · Group</TableHead>
                    <TableHead className="text-gray-400 text-xs uppercase tracking-wider">Total & Payment</TableHead>
                    <TableHead className="text-gray-400 text-xs uppercase tracking-wider text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((b) => (
                    <TableRow key={b.id} className="border-white/5 hover:bg-white/[0.03]">
                      <TableCell className="font-mono text-xs text-accent">#{fmtRef(b)}</TableCell>
                      <TableCell>
                        <div className="text-sm text-white font-medium">{b.customer_name}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <a href={`mailto:${b.customer_email}`} className="text-[11px] text-gray-400 hover:text-accent inline-flex items-center gap-1">
                            <Mail className="h-3 w-3" /> {b.customer_email}
                          </a>
                          {b.customer_phone && (
                            <a href={waLink(b.customer_phone)} target="_blank" rel="noreferrer" className="text-[11px] text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1">
                              <MessageCircle className="h-3 w-3" /> {b.customer_phone}
                            </a>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-200 max-w-[220px]">{b.trek_name}</TableCell>
                      <TableCell className="text-xs text-gray-300">
                        <div>{b.travel_date ? format(new Date(b.travel_date), "PPP") : "Flexible"}</div>
                        <div className="text-gray-500">{b.travelers || "—"} traveler(s)</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-white font-semibold">
                          {b.trek_price_usd ? `$${Number(b.trek_price_usd).toLocaleString()}` : "—"}
                        </div>
                        {b.trek_price_npr ? (
                          <div className="text-[11px] text-gray-500">NPR {Number(b.trek_price_npr).toLocaleString()}</div>
                        ) : null}
                        <Badge className={`mt-1 text-[10px] border ${paymentTone[b.payment_status || "pending"] || paymentTone.pending}`}>
                          {fmtPayment(b.payment_status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-2 justify-end">
                          <Badge className={`text-[10px] border ${statusTone[b.status] || statusTone.pending}`}>
                            {b.status}
                          </Badge>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="icon" variant="ghost" className="h-8 w-8 text-gray-400 hover:text-white">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-[#1a1a24] border-white/10 text-white">
                              <DropdownMenuItem onClick={() => setViewing(b)} className="gap-2">
                                <Eye className="h-4 w-4" /> View Full Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => updateStatus(b.id, { status: "confirmed" })} className="gap-2">
                                <CheckCircle2 className="h-4 w-4" /> Approve Booking
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => updateStatus(b.id, { status: "paid", payment_status: "paid" })} className="gap-2">
                                <CheckCircle2 className="h-4 w-4" /> Mark Fully Paid
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => updateStatus(b.id, { status: "archived" })} className="gap-2 text-red-300">
                                <Archive className="h-4 w-4" /> Cancel / Archive
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        {/* Details modal */}
        <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
          <DialogContent className="bg-[#111118] border-white/10 text-white max-w-lg">
            <DialogHeader>
              <DialogTitle>Booking #{viewing && fmtRef(viewing)}</DialogTitle>
            </DialogHeader>
            {viewing && (
              <div className="space-y-3 text-sm">
                <div><span className="text-gray-500">Customer:</span> {viewing.customer_name}</div>
                <div><span className="text-gray-500">Email:</span> {viewing.customer_email}</div>
                <div><span className="text-gray-500">Phone:</span> {viewing.customer_phone || "—"}</div>
                <div><span className="text-gray-500">Adventure:</span> {viewing.trek_name}</div>
                <div><span className="text-gray-500">Date:</span> {viewing.travel_date || "Flexible"}</div>
                <div><span className="text-gray-500">Travelers:</span> {viewing.travelers || "—"}</div>
                <div><span className="text-gray-500">Payment method:</span> {viewing.payment_method || "—"}</div>
                <div><span className="text-gray-500">Total:</span> ${viewing.trek_price_usd ?? "—"} · NPR {Number(viewing.trek_price_npr || 0).toLocaleString()}</div>
                {viewing.special_requests && (
                  <div className="bg-white/5 rounded-lg p-3 text-xs italic text-gray-300">
                    "{viewing.special_requests}"
                  </div>
                )}
                <div className="text-[11px] text-gray-600 pt-2 border-t border-white/10">
                  Created {format(new Date(viewing.created_at), "PPpp")}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminBookings;
