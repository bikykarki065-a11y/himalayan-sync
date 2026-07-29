import { useEffect } from "react";
import { motion } from "framer-motion";
import { BadgeCheck, ExternalLink, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import WhatsAppButton from "@/components/WhatsAppButton";
import { useAffiliations } from "@/hooks/useCompanyContent";

const initials = (name?: string | null, short?: string | null) => {
  if (short) return short.slice(0, 4).toUpperCase();
  return (name ?? "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
};

const AffiliationsPage = () => {
  const { data: affiliations = [], isLoading } = useAffiliations();

  useEffect(() => {
    document.title = "Our Affiliations & Licences — Himalayan Sync Treks";
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white">
        <div className="container mx-auto px-4 lg:px-8 py-24 md:py-32">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.25em]">
            <ShieldCheck className="h-3.5 w-3.5" /> Affiliations
          </div>
          <h1 className="mt-4 font-display text-4xl md:text-6xl font-bold max-w-3xl leading-tight">
            Licensed, audited and accountable to Nepal&apos;s tourism authorities
          </h1>
          <p className="mt-5 text-lg text-white/70 max-w-2xl font-body">
            Every membership below is current and independently verifiable. Check our licence
            numbers directly with the issuing organisation before you book.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-64 rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : affiliations.length === 0 ? (
            <p className="text-center text-muted-foreground py-20 font-body">
              Affiliations will be published shortly.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {affiliations.map((a, i) => (
                <motion.article
                  key={a?.id ?? i}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: Math.min(i * 0.06, 0.4) }}
                  className="group flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 shrink-0 rounded-xl border border-border bg-white flex items-center justify-center overflow-hidden">
                      {a?.logo_url ? (
                        <img
                          src={a.logo_url}
                          alt={`${a?.name ?? "Partner"} logo`}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain p-2"
                        />
                      ) : (
                        <span className="font-display text-sm font-bold text-primary">
                          {initials(a?.name, a?.short_name)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      {a?.short_name && (
                        <p className="text-xs uppercase tracking-[0.2em] text-accent">{a.short_name}</p>
                      )}
                      <h2 className="font-display text-base font-bold text-foreground leading-snug">
                        {a?.name ?? "Partner organisation"}
                      </h2>
                    </div>
                  </div>

                  {a?.license_no && (
                    <div className="mt-5 inline-flex items-center gap-2 self-start rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 border border-emerald-100">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Verification ID: <span className="font-mono">{a.license_no}</span>
                    </div>
                  )}

                  <p className="mt-4 font-body text-sm text-muted-foreground leading-relaxed flex-1">
                    {a?.description ?? ""}
                  </p>

                  {a?.website_url && (
                    <a
                      href={a.website_url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-accent transition-colors"
                    >
                      Verify with {a?.short_name ?? "organisation"}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      <Newsletter />
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default AffiliationsPage;
