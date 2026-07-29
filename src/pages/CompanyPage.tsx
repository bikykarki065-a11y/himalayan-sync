import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { companyBySlug, companyPages } from "@/data/tripCatalog";

const CompanyPage = () => {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const page = companyBySlug(slug);

  if (!page) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
        <h1 className="text-2xl font-bold mb-2">Page not found</h1>
        <Button onClick={() => navigate("/")}>Back home</Button>
      </div>
    );
  }

  const related = companyPages.filter((p) => p.slug !== slug).slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section className="relative bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 pt-32 pb-16">
        <div className="container mx-auto px-6 lg:px-8 max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-300 mb-3">Company</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight mb-4">
              {page.title}
            </h1>
            <p className="text-lg text-white/70">{page.intro}</p>
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto px-6 lg:px-8 py-16 max-w-4xl">
        <div className="space-y-10">
          {page.body.map((b) => (
            <div key={b.heading}>
              <h2 className="font-display text-2xl font-bold mb-3">{b.heading}</h2>
              <p className="text-white/70 leading-relaxed">{b.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-10 border-t border-white/10">
          <h3 className="font-display text-lg font-bold mb-4">More about us</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                to={`/company/${r.slug}`}
                className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/[0.08] transition-colors"
              >
                <span className="font-medium">{r.title}</span>
                <ArrowRight className="h-4 w-4 text-emerald-300" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <WhatsAppButton />
      <Footer />
    </div>
  );
};

export default CompanyPage;
