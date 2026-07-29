import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Car, Plane, Users, Luggage, Snowflake, ShieldCheck, Maximize2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import WhatsAppButton from "@/components/WhatsAppButton";
import Lightbox from "@/components/Lightbox";
import { useFleets } from "@/hooks/useCompanyContent";

const TABS = [
  { key: "all", label: "All Vehicles", icon: Car },
  { key: "ground", label: "Ground Transportation", icon: Car },
  { key: "aerial", label: "Aerial Support", icon: Plane },
];

const Fleets = () => {
  const { data: fleets = [], isLoading } = useFleets();
  const [tab, setTab] = useState("all");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [lightboxSet, setLightboxSet] = useState<{ src: string; title?: string | null }[]>([]);

  useEffect(() => {
    document.title = "Our Fleets — Vehicles & Helicopters | Himalayan Sync Treks";
  }, []);

  const filtered = useMemo(
    () => (tab === "all" ? fleets : fleets.filter((f) => (f?.category ?? "ground") === tab)),
    [fleets, tab],
  );

  const openGallery = (images: string[], title: string | null | undefined, i: number) => {
    setLightboxSet(images.map((src) => ({ src, title })));
    setLightbox(i);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 text-white">
        <div className="container mx-auto px-4 lg:px-8 py-24 md:py-32">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.25em]">
            <Car className="h-3.5 w-3.5" /> Our Fleets
          </div>
          <h1 className="mt-4 font-display text-4xl md:text-6xl font-bold max-w-3xl leading-tight">
            From 4WD jeeps to high-altitude helicopters
          </h1>
          <p className="mt-5 text-lg text-white/70 max-w-2xl font-body">
            Maintained, insured and driven by licensed crews — the ground and aerial support
            behind every Himalayan Sync departure.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-wrap gap-2 mb-10">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.key}
                  onClick={() => { setTab(t.key); setLightbox(null); }}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    tab === t.key
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {isLoading ? (
            <div className="space-y-6">
              {[0, 1].map((i) => <div key={i} className="h-72 rounded-2xl bg-muted animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-20 font-body">
              Fleet details will be published shortly.
            </p>
          ) : (
            <div className="space-y-8">
              {filtered.map((v, idx) => {
                const images = v?.images ?? [];
                const specs = [
                  { icon: Users, label: "Capacity", value: v?.capacity },
                  { icon: Luggage, label: "Luggage Allowance", value: v?.luggage_allowance },
                  { icon: Snowflake, label: "Climate Control", value: v?.climate_control },
                  { icon: ShieldCheck, label: "Safety Equipment", value: v?.safety_equipment },
                ].filter((s) => !!s.value);

                return (
                  <motion.article
                    key={v?.id ?? idx}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4 }}
                    className="grid lg:grid-cols-2 gap-0 overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
                  >
                    <div className="bg-muted">
                      {images.length > 0 ? (
                        <div className="grid grid-cols-2 gap-1 h-full min-h-[16rem]">
                          {images.slice(0, 4).map((src, i) => (
                            <button
                              key={`${src}-${i}`}
                              onClick={() => openGallery(images, v?.name, i)}
                              className={`group relative overflow-hidden ${images.length === 1 ? "col-span-2" : ""}`}
                            >
                              <img
                                src={src}
                                alt={`${v?.name ?? "Vehicle"} photo ${i + 1}`}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                              {i === 3 && images.length > 4 && (
                                <span className="absolute inset-0 bg-foreground/60 text-background font-display font-semibold flex items-center justify-center">
                                  +{images.length - 4} more
                                </span>
                              )}
                              <span className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 rounded-full bg-background/90 flex items-center justify-center">
                                <Maximize2 className="h-3.5 w-3.5 text-foreground" />
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="flex h-full min-h-[16rem] items-center justify-center text-muted-foreground">
                          {(v?.category ?? "ground") === "aerial" ? (
                            <Plane className="h-10 w-10" />
                          ) : (
                            <Car className="h-10 w-10" />
                          )}
                        </div>
                      )}
                    </div>

                    <div className="p-6 md:p-8">
                      <span className="text-xs uppercase tracking-[0.2em] text-accent">
                        {(v?.category ?? "ground") === "aerial" ? "Aerial Support" : "Ground Transportation"}
                      </span>
                      <h2 className="mt-2 font-display text-2xl font-bold text-foreground">
                        {v?.name ?? "Vehicle"}
                      </h2>
                      {v?.description && (
                        <p className="mt-3 font-body text-muted-foreground leading-relaxed">
                          {v.description}
                        </p>
                      )}

                      <dl className="mt-6 grid sm:grid-cols-2 gap-4">
                        {specs.map((s) => {
                          const Icon = s.icon;
                          return (
                            <div key={s.label} className="flex gap-3">
                              <Icon className="h-4 w-4 mt-0.5 shrink-0 text-accent" />
                              <div>
                                <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                                  {s.label}
                                </dt>
                                <dd className="font-body text-sm text-foreground">{s.value}</dd>
                              </div>
                            </div>
                          );
                        })}
                      </dl>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Lightbox items={lightboxSet} index={lightbox} onClose={() => setLightbox(null)} onNavigate={setLightbox} />

      <Newsletter />
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Fleets;
