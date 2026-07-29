import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { usePaymentSettings, PaymentSetting } from "@/hooks/useSiteContent";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Save, CreditCard, Plus } from "lucide-react";
import DirectBankTransferForm from "./DirectBankTransferForm";

const DEFAULT_GATEWAYS = ["Stripe", "PayPal", "Bank Transfer"];

const ManagePaymentSettings = () => {
  const queryClient = useQueryClient();
  const { data: settings = [], isLoading } = usePaymentSettings();
  const [drafts, setDrafts] = useState<Record<string, { is_enabled: boolean; instructions_or_details: string }>>({});

  useEffect(() => {
    const m: Record<string, { is_enabled: boolean; instructions_or_details: string }> = {};
    settings.forEach((s) => { m[s.id] = { is_enabled: s.is_enabled, instructions_or_details: s.instructions_or_details ?? "" }; });
    setDrafts(m);
  }, [settings]);

  const seedMissing = async () => {
    const have = new Set(settings.map((s) => s.gateway_name));
    const missing = DEFAULT_GATEWAYS.filter((g) => !have.has(g));
    if (missing.length === 0) { toast.info("All default gateways exist"); return; }
    const { error } = await (supabase.from as any)("payment_settings").insert(
      missing.map((g) => ({ gateway_name: g, is_enabled: true, instructions_or_details: null }))
    );
    if (error) return toast.error(error.message);
    toast.success(`Added ${missing.length} gateway(s)`);
    queryClient.invalidateQueries({ queryKey: ["payment_settings"] });
  };

  const save = async (s: PaymentSetting) => {
    const d = drafts[s.id]; if (!d) return;
    const { error } = await (supabase.from as any)("payment_settings")
      .update({ is_enabled: d.is_enabled, instructions_or_details: d.instructions_or_details || null, updated_at: new Date().toISOString() })
      .eq("id", s.id);
    if (error) return toast.error(error.message);
    toast.success(`${s.gateway_name} saved`);
    queryClient.invalidateQueries({ queryKey: ["payment_settings"] });
  };

  const toggle = async (s: PaymentSetting, value: boolean) => {
    setDrafts((p) => ({ ...p, [s.id]: { ...p[s.id], is_enabled: value } }));
    const { error } = await (supabase.from as any)("payment_settings")
      .update({ is_enabled: value, updated_at: new Date().toISOString() })
      .eq("id", s.id);
    if (error) return toast.error(error.message);
    queryClient.invalidateQueries({ queryKey: ["payment_settings"] });
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
            <CreditCard className="h-5 w-5 text-accent" />
          </div>
          <h2 className="font-display text-lg font-bold text-white">Payment Gateways</h2>
        </div>
        {settings.length < DEFAULT_GATEWAYS.length && (
          <Button size="sm" onClick={seedMissing} className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-xl">
            <Plus className="h-4 w-4 mr-1" /> Seed defaults
          </Button>
        )}
      </div>

      {isLoading ? (
        <p className="text-gray-500 text-sm">Loading…</p>
      ) : settings.length === 0 ? (
        <p className="text-sm text-gray-500">No payment gateways configured. Click <span className="text-accent">Seed defaults</span>.</p>
      ) : (
        <div className="space-y-4">
          {settings.map((s) => {
            const d = drafts[s.id] ?? { is_enabled: s.is_enabled, instructions_or_details: "" };
            const isBank = s.gateway_name.toLowerCase().includes("bank");
            return (
              <div key={s.id} className="rounded-xl border border-white/10 bg-[#0a0a0f] p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-white">{s.gateway_name}</p>
                    <p className="text-xs text-gray-500">{d.is_enabled ? "Visible on checkout" : "Hidden from checkout"}</p>
                  </div>
                  <Switch checked={d.is_enabled} onCheckedChange={(v) => toggle(s, v)} />
                </div>
                {isBank && (
                  <div className="mt-4 space-y-2">
                    <Label className="text-[10px] uppercase tracking-wider text-gray-400">Bank Details (shown on checkout)</Label>
                    <Textarea
                      rows={7}
                      value={d.instructions_or_details}
                      onChange={(e) => setDrafts((p) => ({ ...p, [s.id]: { ...p[s.id], instructions_or_details: e.target.value } }))}
                      placeholder={`Bank Name: ...\nAccount Name: ...\nAccount Number: ...\nSWIFT / BIC: ...\nIBAN: ...\nBranch: ...`}
                      className="bg-[#0a0a0f] border-white/10 text-white font-mono text-sm"
                    />
                    <div className="flex justify-end">
                      <Button size="sm" onClick={() => save(s)} className="bg-accent text-accent-foreground hover:bg-accent/90">
                        <Save className="h-4 w-4 mr-1" /> Save Details
                      </Button>
                    </div>
                    <p className="text-[11px] text-gray-500">
                      Tip: one field per line as <code className="text-accent">Key: Value</code>. Each line is parsed into a copyable row on checkout.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <DirectBankTransferForm />
    </div>
  );
};

export default ManagePaymentSettings;
