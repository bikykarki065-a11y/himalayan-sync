import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Leaf, Trash2, Users, Droplet, Sprout } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import WhatsAppButton from "@/components/WhatsAppButton";
import Lightbox from "@/components/Lightbox";
import { useSustainabilityPillars, useSustainabilityMetrics } from "@/hooks/useCompanyContent";

const ICONS: Record<string, React.ElementType> = {
  leaf: Leaf,
  trash: Trash2,
  users: Users,
  droplet: Droplet,
  sprout: Sprout,
};

const Sustainability = () => {
  const { data: pillars = [], isLoading } = useSustainabilityPillars();
  const { data: metrics = [] } = useSustainabilityMetrics();
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    document.title = "Sustainability & Responsible Tourism — Himalayan Sync Treks";
  }, []);

  const active = useMemo(
    () => pillars.find((p) => p?.slug === activeSlug) ?? pillars?.[0],
    [pillars, activeSlug],
  );

  const gallery = (active?.images ?? []).map((src) => ({ src, title: active?.title }));
  const Icon = ICONS[active?.icon ?? "leaf"] ?? Leaf;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white">
        <div className="container mx-auto px-4 lg:px-8 py-24 md:py-32">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 text-emerald-300 px-3 py-1 text-xs uppercase tracking-[0.25em]">
            <Leaf className="h-3.5 w-3.5" /> Responsible Tourism
          </div>
          <h1 className="mt-4 font-display text-4xl md:text-6xl font-bold max-w-3xl leading-tight">
            Trekking that leaves the mountains better than we found them
          </h1>
          <p className="mt-5 text-lg text-white/70 max-w-2xl font-body">
            Four operating commitments — eco-friendly trails, leave no trace, porter welfare and
            plastic reduction — audited every season, not just advertised.
          </p>
        </div>
      </section>

      {/* Commitment banner */}
      {metrics.length > 0 && (
        <section className="bg-emerald-900 text-white">
          <div className="container mx-auto px-4 lg:px-8 py-10">
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-300 text-center mb-8">
              Our Sustainability Commitment
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {metrics.map((m, i) => (
                <div key={m?.id ?? i} className="text-center">
                  <p className="font-display text-3xl md:text-4xl font-bold">{m?.value ?? "—"}</p>
                  <p className="mt-2 text-sm text-emerald-100/80 font-body">{m?.label ?? ""}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Segmented pillars */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          {isLoading ? (
            <div className="h-80 rounded-2xl bg-muted animate-pulse" />
          ) : (
            <>
              <div className="flex flex-wrap gap-2 justify-center mb-10">
                {pillars.map((p) => {
                  const isActive = (active?.slug ?? "") === p?.slug;
                  const PIcon = ICONS[p?.icon ?? "leaf"] ?? Leaf;
                  return (
                    <button
                      key={p?.id ?? p?.slug}
                      onClick={() => { setActiveSlug(p?.slug ?? null); setLightbox(null); }}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? "border-emerald-700 bg-emerald-700 text-white"
                          : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-foreground/30"
                      }`}
                    >
                      <PIcon className="h-4 w-4" />
                      {p?.title ?? "Commitment"}
                    </button>
                  );
                })}
              </div>

              {active && (
                <motion.div
                  key={active?.slug ?? "pillar"}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="grid lg:grid-cols-5 gap-10 items-start"
                >
                  <div className="lg:col-span-2">
                    <div className="h-12 w-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h2 className="mt-5 font-display text-2xl md:text-3xl font-bold text-foreground">
                      {active?.title ?? ""}
                    </h2>
                    {active?.summary && (
                      <p className="mt-3 font-body text-accent">{active.summary}</p>
                    )}
                    <p className="mt-4 font-body text-muted-foreground leading-relaxed">
                      {active?.body ?? ""}
                    </p>
                  </div>

                  <div className="lg:col-span-3">
                    {gallery.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {gallery.map((g, i) => (
                          <button
                            key={`${g.src}-${i}`}
                            onClick={() => setLightbox(i)}
                            className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-muted"
                          >
                            <img
                              src={g.src}
                              alt={`${active?.title ?? "Initiative"} photo ${i + 1}`}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground font-body">
                        Photos of this initiative are being added.
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </>
          )}
        </div>
      </section>

      <Lightbox items={gallery} index={lightbox} onClose={() => setLightbox(null)} onNavigate={setLightbox} />

      <Newsletter />
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Sustainability;
