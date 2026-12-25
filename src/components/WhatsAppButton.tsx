import { useState, useEffect } from "react";
import { MessageCircle, X, Shield, PhoneCall, UserCheck, Clock } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { loadRepresentatives, Representative } from "@/lib/representatives";
import { supabase } from "@/integrations/supabase/client";

interface WhatsAppButtonProps {
  trekName?: string;
  trekPrice?: number;
}

export const WhatsAppButton = ({ trekName, trekPrice }: WhatsAppButtonProps) => {
  const [showOptions, setShowOptions] = useState(false);
  const [reps, setReps] = useState<Representative[]>([]);
  const currentYear = new Date().getFullYear();

  const fetchReps = async () => {
    let local = loadRepresentatives();
    try {
      const { data } = await (supabase.from as any)("representatives")
        .select("*")
        .order("sort_order", { ascending: true });
      if (data && data.length > 0) {
        const remote = data.map((d: any) => ({
          id: d.id,
          name: d.name,
          role: d.role || d.region || "Expeditions Lead",
          whatsapp_number: d.whatsapp_number || "+977 9808775138",
          status: d.status || (d.is_active !== false ? "Active / On Duty" : "Inactive"),
          is_active: d.is_active !== false,
          photo_url: d.photo_url,
          region: d.region,
          sort_order: d.sort_order ?? 1,
        }));

        // Merge remote DB with local defaults to guarantee all 4 family members stay present
        const map = new Map<string, Representative>();
        local.forEach((r) => map.set(r.id, r));
        remote.forEach((r: Representative) => map.set(r.id, r));
        local = Array.from(map.values()).sort((a, b) => a.sort_order - b.sort_order);
      }
    } catch {}

    setReps(local);
  };

  useEffect(() => {
    fetchReps();
  }, [showOptions]);

  const defaultMsg = trekName && trekPrice
    ? `Namaste Himalayan Sync! I am viewing ${trekName} ($${trekPrice}). I would like to check availability for ${currentYear}.`
    : "Namaste Himalayan Sync Treks! I would like to inquire about upcoming trek departures and custom itineraries.";

  const formatWaLink = (phone: string, roleName: string) => {
    const cleanNum = phone.replace(/\D/g, "");
    const msg = encodeURIComponent(`${defaultMsg} (Connecting with ${roleName})`);
    return `https://wa.me/${cleanNum}?text=${msg}`;
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {showOptions && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="absolute bottom-16 right-0 bg-[#111118] border border-white/10 rounded-2xl shadow-2xl overflow-hidden w-80 mb-2 text-white"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-emerald-900/50 to-slate-900 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#25D366] flex items-center justify-center shrink-0 shadow-lg">
                  <MessageCircle className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white leading-none">Chat with Himalayan Sync</h3>
                  <p className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1">
                    <UserCheck className="h-3 w-3" /> Family Lead Guides &amp; Support
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowOptions(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Family Members List */}
            <div className="p-2 space-y-1.5 max-h-96 overflow-y-auto">
              {reps.map((rep) => {
                const isAvailable = rep.is_active && !rep.status.toLowerCase().includes("leave");
                return (
                  <a
                    key={rep.id}
                    href={formatWaLink(rep.whatsapp_number, rep.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex items-start gap-3 p-3 rounded-xl border transition-all ${
                      isAvailable
                        ? "bg-white/5 border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/10"
                        : "bg-white/[0.02] border-white/5 opacity-75 hover:bg-white/5"
                    }`}
                  >
                    <div className="relative shrink-0 mt-0.5">
                      {rep.photo_url ? (
                        <img
                          src={rep.photo_url}
                          alt={rep.name}
                          className="w-10 h-10 rounded-full object-cover border border-white/10"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-accent font-bold text-xs">
                          {rep.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#111118] ${
                          isAvailable ? "bg-emerald-500" : "bg-amber-500"
                        }`}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className="font-bold text-xs text-white group-hover:text-emerald-300 truncate">
                          {rep.name}
                        </p>
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded-full border font-semibold ${
                            isAvailable
                              ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                              : "bg-amber-500/15 text-amber-400 border-amber-500/30"
                          }`}
                        >
                          {rep.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 truncate mt-0.5">{rep.role}</p>
                      <p className="text-[10px] font-mono text-emerald-400/90 mt-1 flex items-center gap-1">
                        <MessageCircle className="h-3 w-3" /> {rep.whatsapp_number}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>

            <div className="p-3 bg-[#0a0a0f] border-t border-white/10 text-center text-[10px] text-gray-500">
              Direct 24/7 Himalayan Family Support · Instant Response
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setShowOptions(!showOptions)}
        className="bg-[#25D366] hover:bg-[#20bd5a] text-white p-4 rounded-full shadow-2xl transition-all hover:scale-110 flex items-center justify-center group"
        aria-label="Chat on WhatsApp"
      >
        {showOptions ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  );
};

export default WhatsAppButton;
