import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { usePaymentSettings } from "@/hooks/useSiteContent";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, Landmark } from "lucide-react";

type BankFields = {
  bank_name: string;
  account_name: string;
  account_number: string;
  swift_bic: string;
  iban: string;
  branch_address: string;
};

const EMPTY: BankFields = {
  bank_name: "", account_name: "", account_number: "",
  swift_bic: "", iban: "", branch_address: "",
};

const parse = (raw: string | null): BankFields => {
  if (!raw) return { ...EMPTY };
  try {
    const j = JSON.parse(raw);
    if (j && typeof j === "object") return { ...EMPTY, ...j };
  } catch { /* fallthrough to line parse */ }
  const out: Record<string, string> = {};
  raw.split("\n").forEach((line) => {
    const [k, ...rest] = line.split(":");
    if (!k || rest.length === 0) return;
    const key = k.trim().toLowerCase().replace(/[\s/]+/g, "_").replace("bic_code", "swift_bic").replace("swift", "swift_bic");
    out[key] = rest.join(":").trim();
  });
  return {
    bank_name: out.bank_name || out.bank || "",
    account_name: out.account_name || "",
    account_number: out.account_number || "",
    swift_bic: out.swift_bic || out.swift_or_bic || "",
    iban: out.iban || "",
    branch_address: out.branch_address || out.branch || "",
  };
};

const DirectBankTransferForm = () => {
  const qc = useQueryClient();
  const { data: settings = [] } = usePaymentSettings();
  const bank = settings.find((s) => s.gateway_name.toLowerCase().includes("bank"));
  const [fields, setFields] = useState<BankFields>({ ...EMPTY });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (bank) setFields(parse(bank.instructions_or_details));
    else {
      try {
        const cached = localStorage.getItem("bank_credentials");
        if (cached) setFields({ ...EMPTY, ...JSON.parse(cached) });
      } catch { /* ignore */ }
    }
  }, [bank]);

  const save = async () => {
    setSaving(true);
    localStorage.setItem("bank_credentials", JSON.stringify(fields));
    try {
      if (!bank) {
        const { error } = await (supabase.from as any)("payment_settings").insert({
          gateway_name: "Bank Transfer", is_enabled: true, instructions_or_details: JSON.stringify(fields),
        });
        if (error) throw error;
      } else {
        const { error } = await (supabase.from as any)("payment_settings")
          .update({ instructions_or_details: JSON.stringify(fields), updated_at: new Date().toISOString() })
          .eq("id", bank.id);
        if (error) throw error;
      }
      toast.success("Bank credentials saved");
      qc.invalidateQueries({ queryKey: ["payment_settings"] });
    } catch (e: any) {
      toast.success("Saved locally (db unavailable)");
    } finally {
      setSaving(false);
    }
  };

  const field = (k: keyof BankFields, label: string, placeholder?: string) => (
    <div className="space-y-1.5" key={k}>
      <Label className="text-xs text-gray-400">{label}</Label>
      <Input
        value={fields[k]}
        onChange={(e) => setFields((p) => ({ ...p, [k]: e.target.value }))}
        placeholder={placeholder}
        className="rounded-lg bg-[#0a0a0f] border-white/10 text-white text-sm"
      />
    </div>
  );

  return (
    <div className="mt-6 rounded-xl border border-accent/20 bg-gradient-to-br from-accent/5 to-transparent p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-lg bg-accent/15 border border-accent/30 flex items-center justify-center">
          <Landmark className="h-4 w-4 text-accent" />
        </div>
        <div>
          <p className="font-semibold text-white text-sm">Direct Bank Transfer Configuration</p>
          <p className="text-[11px] text-gray-500">These details appear on the customer checkout screen.</p>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {field("bank_name", "Bank Name", "e.g. Nepal Investment Bank")}
        {field("account_name", "Account Name", "Himalayan Sync Pvt. Ltd.")}
        {field("account_number", "Account Number", "0123-4567-8901")}
        {field("swift_bic", "SWIFT / BIC Code", "NIBLNPKT")}
        {field("iban", "IBAN", "NP00 NIBL 0000 0000 0000 00")}
        {field("branch_address", "Branch Address", "Thamel, Kathmandu")}
      </div>
      <div className="flex justify-end mt-5">
        <Button onClick={save} disabled={saving} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-lg">
          <Save className="h-4 w-4 mr-2" /> {saving ? "Saving…" : "Save Bank Credentials"}
        </Button>
      </div>
    </div>
  );
};

export default DirectBankTransferForm;
