import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, FileUp, CheckCircle2, AlertCircle, Building2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useConfigMap } from "@/hooks/useSiteConfig";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onClose: () => void;
  bookingId: string | null;
  customerEmail: string;
  /** Called after successful upload + status flip to 'awaiting_review' */
  onUploaded: () => void;
}

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

const ReceiptUploadModal = ({ open, onClose, bookingId, customerEmail, onUploaded }: Props) => {
  const { config } = useConfigMap();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bankName = config["bank_name"] || "Nepal Investment Mega Bank";
  const accountName = config["bank_account_name"] || "Himalayan Sync Treks Pvt. Ltd.";
  const accountNumber = config["bank_account_number"] || "—";

  const reset = () => {
    setFile(null);
    setError(null);
    setUploading(false);
  };

  const close = () => {
    if (uploading) return;
    reset();
    onClose();
  };

  const handleFile = (f: File | null) => {
    setError(null);
    if (!f) return setFile(null);
    if (!ACCEPTED.includes(f.type)) {
      setError("Please upload a JPG, PNG, WEBP, or PDF.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("File must be smaller than 8MB.");
      return;
    }
    setFile(f);
  };

  const submit = async () => {
    if (!file || !bookingId) return;
    setUploading(true);
    setError(null);

    const ext = file.name.split(".").pop() || "bin";
    const path = `${bookingId}/${Date.now()}-receipt.${ext}`;

    const { error: upErr } = await supabase.storage
      .from("receipts")
      .upload(path, file, { contentType: file.type, upsert: false });

    if (upErr) {
      setUploading(false);
      setError(upErr.message);
      return;
    }

    const { error: dbErr } = await supabase
      .from("bookings")
      .update({
        receipt_url: path,
        receipt_uploaded_at: new Date().toISOString(),
        status: "awaiting_review",
      } as never)
      .eq("id", bookingId);

    if (dbErr) {
      setUploading(false);
      setError(`Upload OK, but couldn't update booking: ${dbErr.message}`);
      return;
    }

    toast.success("Receipt sent for review");
    setUploading(false);
    onUploaded();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-w-lg bg-foreground border-white/15 text-primary-foreground">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-primary-foreground">
            Upload your bank transfer receipt
          </DialogTitle>
        </DialogHeader>

        {/* Bank details summary */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2">
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="h-3.5 w-3.5 text-accent" />
            <span className="font-body text-[10px] uppercase tracking-widest text-accent">
              Transfer To
            </span>
          </div>
          <p className="font-body text-sm"><span className="text-primary-foreground/50">Bank:</span> {bankName}</p>
          <p className="font-body text-sm"><span className="text-primary-foreground/50">Account:</span> {accountName}</p>
          <p className="font-mono text-sm"><span className="text-primary-foreground/50 font-body">A/C #:</span> {accountNumber}</p>
        </div>

        {/* File picker */}
        <label className="block">
          <div className="rounded-xl border-2 border-dashed border-white/20 hover:border-accent/50 transition-colors p-6 text-center cursor-pointer">
            {file ? (
              <div className="flex items-center justify-center gap-2 text-accent">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-body text-sm">{file.name}</span>
              </div>
            ) : (
              <>
                <FileUp className="h-8 w-8 text-primary-foreground/40 mx-auto mb-2" />
                <p className="font-body text-sm text-primary-foreground/80">Click to select a receipt</p>
                <p className="font-body text-xs text-primary-foreground/40 mt-1">JPG, PNG, WEBP, or PDF · max 8MB</p>
              </>
            )}
          </div>
          <Input
            type="file"
            accept={ACCEPTED.join(",")}
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          />
        </label>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <p className="font-body text-xs">{error}</p>
          </div>
        )}

        <p className="font-body text-xs text-primary-foreground/55 leading-relaxed">
          We'll email <span className="text-primary-foreground/85">{customerEmail}</span> as soon as our team approves your payment — usually within a few business hours.
        </p>

        <div className="flex gap-3 pt-2">
          <Button variant="outline" onClick={close} disabled={uploading} className="flex-1 rounded-xl bg-transparent border-white/20 text-primary-foreground hover:bg-white/10 hover:text-primary-foreground">
            I'll do it later
          </Button>
          <Button onClick={submit} disabled={!file || uploading} className="flex-1 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 gap-2">
            {uploading ? <><Loader2 className="h-4 w-4 animate-spin" /> Uploading…</> : <>Submit for review</>}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReceiptUploadModal;
