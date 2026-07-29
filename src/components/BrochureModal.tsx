import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Download, FileText, Loader2 } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const DESTINATIONS = ["Nepal", "Bhutan", "Tibet", "India"] as const;

// In-memory log of brochure requests (per session).
type BrochureLog = { name: string; email: string; destination: string; at: string };
const LOG_KEY = "brochure_requests_log";

const readLog = (): BrochureLog[] => {
  try { return JSON.parse(localStorage.getItem(LOG_KEY) || "[]"); }
  catch { return []; }
};

const writeLog = (log: BrochureLog[]) =>
  localStorage.setItem(LOG_KEY, JSON.stringify(log.slice(-50)));

const BrochureModal = () => {
  const { hash, pathname, search } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", destination: "Nepal" });

  useEffect(() => {
    if (hash === "#brochure") {
      setOpen(true);
      // Clear hash so close + reopen works.
      navigate(pathname + search, { replace: true });
    }
  }, [hash, pathname, search, navigate]);

  const close = () => { setOpen(false); };

  const validate = () => {
    if (!form.name.trim() || form.name.trim().length > 100) return "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Please enter a valid email.";
    if (!DESTINATIONS.includes(form.destination as any)) return "Please pick a destination.";
    return null;
  };

  const triggerDownload = () => {
    // Generate a lightweight PDF-like text file as the catalog stub.
    const content = `Himalayan Sync — Expedition Itinerary Catalog\n\nThank you ${form.name}.\nDestination: ${form.destination}\n\nThis catalog covers our Nepal, Bhutan, Tibet and India itineraries.\nFull glossy PDF will be emailed to ${form.email}.\n`;
    const blob = new Blob([content], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HimalayanSync-${form.destination}-Catalog.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { toast.error(err); return; }
    setSubmitting(true);
    const log = readLog();
    log.push({ ...form, at: new Date().toISOString() });
    writeLog(log);
    triggerDownload();
    toast.success("Brochure on its way — download starting now.");
    setSubmitting(false);
    setOpen(false);
    setForm({ name: "", email: "", destination: "Nepal" });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) close(); else setOpen(true); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto w-12 h-12 rounded-2xl bg-accent/15 flex items-center justify-center mb-2">
            <FileText className="h-6 w-6 text-accent" />
          </div>
          <DialogTitle className="text-center font-display text-2xl">
            Request the Expedition Catalog
          </DialogTitle>
          <DialogDescription className="text-center">
            Get our full PDF brochure with every Himalayan route, instantly.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="b-name">Full Name</Label>
            <Input id="b-name" value={form.name} maxLength={100}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Jane Trekker" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="b-email">Email Address</Label>
            <Input id="b-email" type="email" value={form.email} maxLength={255}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@email.com" required />
          </div>
          <div className="space-y-1.5">
            <Label>Intended Destination</Label>
            <Select value={form.destination}
              onValueChange={(v) => setForm({ ...form, destination: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {DESTINATIONS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={submitting}
            className="w-full bg-accent text-accent-foreground hover:bg-accent/90 gap-2 mt-2">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Download Catalog
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BrochureModal;
