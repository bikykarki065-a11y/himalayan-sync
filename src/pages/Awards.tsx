import { useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, Award as AwardIcon, Calendar } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import WhatsAppButton from "@/components/WhatsAppButton";
import { useAwards } from "@/hooks/useCompanyContent";

const Awards = () => {
  const { data: awards = [], isLoading } = useAwards();

  useEffect(() => {
    document.title = "Awards & Achievements — Himalayan Sync Treks";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950 text-white">
        <div className="container mx-auto px-4 lg:px-8 py-24 md:py-32">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 text-amber-300 px-3 py-1 text-xs uppercase tracking-[0.25em]">
            <Trophy className="h-3.5 w-3.5" /> Recognition
          </div>
          <h1 className="mt-4 font-display text-4xl md:text-6xl font-bold max-w-3xl leading-tight">
            Awards &amp; achievements earned on the trail
          </h1>
          <p className="mt-5 text-lg text-white/70 max-w-2xl font-body">
            Industry awards, traveller excellence badges and national tourism recognitions —
            year by year.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
          {isLoading ? (
            <div className="space-y-6">
              {[0, 1, 2].map((i) => <div key={i} className="h-32 rounded-2xl bg-muted animate-pulse" />)}
            </div>
          ) : awards.length === 0 ? (
            <p className="text-center text-muted-foreground py-20 font-body">
              Awards will be published shortly.
            </p>
          ) : (
            <ol className="relative border-l border-border pl-6 md:pl-10 space-y-8">
              {awards.map((a, i) => (
                <motion.li
                  key={a?.id ?? i}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: Math.min(i * 0.06, 0.4) }}
                  className="relative"
                >
                  <span className="absolute -left-[31px] md:-left-[47px] top-6 h-3 w-3 rounded-full bg-amber-500 ring-4 ring-background" />
                  <article className="flex flex-col sm:flex-row gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-lg">
                    <div className="h-20 w-20 shrink-0 rounded-xl border border-border bg-white flex items-center justify-center overflow-hidden">
                      {a?.badge_image_url ? (
                        <img
                          src={a.badge_image_url}
                          alt={`${a?.title ?? "Award"} badge`}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain p-2"
                        />
                      ) : (
                        <AwardIcon className="h-8 w-8 text-amber-500" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-display text-lg font-bold text-foreground">
                          {a?.title ?? "Award"}
                        </h2>
                        {a?.year && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                            <Calendar className="h-3 w-3" /> {a.year}
                          </span>
                        )}
                      </div>
                      {a?.organization && (
                        <p className="mt-1 text-sm font-medium text-accent">{a.organization}</p>
                      )}
                      {a?.description && (
                        <p className="mt-3 font-body text-sm text-muted-foreground leading-relaxed">
                          {a.description}
                        </p>
                      )}
                    </div>
                  </article>
                </motion.li>
              ))}
            </ol>
          )}
        </div>
      </section>

      <Newsletter />
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Awards;
