import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { usePartners } from "@/hooks/usePartners";
import { Award, ExternalLink, Loader2 } from "lucide-react";

const CATEGORY_LABELS: Record<string, string> = {
  partner: "Trusted Partners",
  award: "Awards & Recognition",
  certification: "Certifications",
};

const Partners = () => {
  const { partners, loading } = usePartners();

  const grouped = partners.reduce<Record<string, typeof partners>>((acc, p) => {
    (acc[p.category] = acc[p.category] || []).push(p);
    return acc;
  }, {});

  useEffect(() => { document.title = "Partners & Awards — Himalayan Sync Treks"; }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white py-24 md:py-32">
        <div className="container mx-auto px-4 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 text-white/80 px-3 py-1 text-xs uppercase tracking-widest mb-4">
            <Award className="h-3.5 w-3.5" /> Recognition
          </div>
          <h1 className="font-display text-4xl md:text-6xl font-bold mb-4">Partners & Awards</h1>
          <p className="max-w-2xl mx-auto text-white/70">
            The organizations, certifications, and industry recognition that back every Himalayan Sync expedition.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>
          ) : partners.length === 0 ? (
            <p className="text-center text-muted-foreground py-20">Partners & awards will appear here soon.</p>
          ) : (
            Object.entries(grouped).map(([cat, list]) => (
              <div key={cat} className="mb-16 last:mb-0">
                <h2 className="font-display text-2xl md:text-3xl font-bold mb-8 text-center">
                  {CATEGORY_LABELS[cat] || cat}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {list.map((p) => (
                    <div key={p.id} className="bg-card border border-border rounded-2xl p-6 hover:shadow-elevated transition-shadow flex flex-col">
                      <div className="h-24 flex items-center justify-center mb-4 bg-muted/30 rounded-xl">
                        {p.logo_url ? (
                          <img src={p.logo_url} alt={p.name} className="max-h-full max-w-full object-contain" />
                        ) : (
                          <Award className="h-10 w-10 text-muted-foreground/50" />
                        )}
                      </div>
                      <h3 className="font-display font-semibold text-lg text-foreground">{p.name}</h3>
                      {p.description && <p className="text-sm text-muted-foreground mt-2 flex-1">{p.description}</p>}
                      {p.website_url && (
                        <a href={p.website_url} target="_blank" rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-1 text-sm text-accent hover:underline">
                          Visit <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Partners;
