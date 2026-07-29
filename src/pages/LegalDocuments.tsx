import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FileCheck2, Maximize2, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import WhatsAppButton from "@/components/WhatsAppButton";
import Lightbox from "@/components/Lightbox";
import { useLegalDocuments } from "@/hooks/useCompanyContent";

const CATEGORIES: { key: string; label: string }[] = [
  { key: "all", label: "All Documents" },
  { key: "registration", label: "Registrations" },
  { key: "tax", label: "Tax Clearance" },
  { key: "licence", label: "Operating Licences" },
  { key: "certificate", label: "Certificates" },
];

const LegalDocuments = () => {
  const { data: documents = [], isLoading } = useLegalDocuments();
  const [tab, setTab] = useState("all");
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    document.title = "Legal Documents & Certificates — Himalayan Sync Treks";
  }, []);

  const filtered = useMemo(
    () => (tab === "all" ? documents : documents.filter((d) => (d?.category ?? "") === tab)),
    [documents, tab],
  );

  const lightboxItems = filtered
    .filter((d) => !!d?.image_url)
    .map((d) => ({
      src: d?.image_url as string,
      title: d?.title,
      caption: [d?.issued_by, d?.reference_no, d?.issue_year].filter(Boolean).join(" · "),
    }));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white">
        <div className="container mx-auto px-4 lg:px-8 py-24 md:py-32">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.25em]">
            <ShieldCheck className="h-3.5 w-3.5" /> Legal & Compliance
          </div>
          <h1 className="mt-4 font-display text-4xl md:text-6xl font-bold max-w-3xl leading-tight">
            Every registration, licence and certificate — open for inspection
          </h1>
          <p className="mt-5 text-lg text-white/70 max-w-2xl font-body">
            Click any document to open a full-screen, high-resolution viewer.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-wrap gap-2 mb-10">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                onClick={() => { setTab(c.key); setLightbox(null); }}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  tab === c.key
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => <div key={i} className="h-80 rounded-2xl bg-muted animate-pulse" />)}
            </div>
          ) : lightboxItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-20 text-center">
              <FileCheck2 className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 font-body text-muted-foreground">
                Documents are being uploaded. Please check back shortly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {lightboxItems.map((doc, i) => (
                <motion.button
                  key={`${doc.src}-${i}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: Math.min(i * 0.05, 0.4) }}
                  onClick={() => setLightbox(i)}
                  className="group text-left rounded-2xl border border-border bg-card overflow-hidden shadow-sm transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                  <div className="relative aspect-[3/4] bg-muted overflow-hidden">
                    <img
                      src={doc.src}
                      alt={doc?.title ?? "Legal document"}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/30 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity h-11 w-11 rounded-full bg-background flex items-center justify-center">
                        <Maximize2 className="h-4 w-4 text-foreground" />
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h2 className="font-display text-base font-bold text-foreground">{doc?.title ?? "Document"}</h2>
                    {doc?.caption && (
                      <p className="mt-1.5 font-body text-xs text-muted-foreground">{doc.caption}</p>
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </section>

      <Lightbox items={lightboxItems} index={lightbox} onClose={() => setLightbox(null)} onNavigate={setLightbox} />

      <Newsletter />
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default LegalDocuments;
