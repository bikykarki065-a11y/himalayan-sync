import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useImpactEventBySlug } from "@/hooks/useImpactEvents";
import { ArrowLeft, HeartHandshake, Loader2, Mail } from "lucide-react";
import { useState } from "react";

const OurImpactDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: event, isLoading } = useImpactEventBySlug(slug);
  const [lightbox, setLightbox] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {isLoading ? (
        <div className="pt-32 flex items-center gap-2 text-gray-500 justify-center py-16">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </div>
      ) : !event ? (
        <div className="pt-32 pb-24 text-center">
          <p className="text-gray-500">This initiative doesn't exist or is no longer published.</p>
          <Link to="/our-impact" className="inline-flex items-center gap-1.5 mt-4 text-emerald-700 font-medium">
            <ArrowLeft className="h-4 w-4" /> Back to all initiatives
          </Link>
        </div>
      ) : (
        <>
          <header className="relative pt-28 pb-10 bg-gradient-to-b from-emerald-50 to-white border-b border-gray-100">
            <div className="max-w-4xl mx-auto px-6">
              <Link to="/our-impact" className="inline-flex items-center gap-1.5 text-sm text-emerald-700 mb-4">
                <ArrowLeft className="h-4 w-4" /> All initiatives
              </Link>
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-full">
                {event.event_month}
              </span>
              <h1 className="mt-3 text-3xl md:text-5xl font-bold text-gray-900 tracking-tight">{event.title}</h1>
              {event.summary && <p className="mt-4 text-lg text-gray-600">{event.summary}</p>}
            </div>
          </header>

          {event.featured_image && (
            <div className="max-w-5xl mx-auto px-6 -mt-2">
              <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-gray-100 shadow-lg">
                <img src={event.featured_image} alt={event.title} className="w-full h-full object-cover" />
              </div>
            </div>
          )}

          <article className="max-w-3xl mx-auto px-6 py-12">
            {event.content && (
              <div className="prose prose-lg max-w-none whitespace-pre-wrap text-gray-800 leading-relaxed">
                {event.content}
              </div>
            )}
          </article>

          {event.gallery_images && event.gallery_images.length > 0 && (
            <section className="max-w-6xl mx-auto px-6 pb-12">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Photo Gallery</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {event.gallery_images.map((url, i) => (
                  <button key={url + i} onClick={() => setLightbox(url)}
                    className="aspect-square rounded-xl overflow-hidden bg-gray-100 group">
                    <img src={url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="max-w-3xl mx-auto px-6 pb-20">
            <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 text-white p-8 md:p-10 shadow-xl">
              <HeartHandshake className="h-8 w-8 mb-3 opacity-90" />
              <h3 className="text-2xl font-bold">Want to collaborate or support our next community initiative?</h3>
              <p className="mt-2 text-emerald-50">
                Whether you're a partner, sponsor, or fellow trekker who wants to contribute — we'd love to hear from you.
              </p>
              <Link to="/contact"
                className="mt-5 inline-flex items-center gap-2 bg-white text-emerald-700 font-semibold px-5 py-2.5 rounded-full hover:bg-emerald-50 transition">
                <Mail className="h-4 w-4" /> Get in touch with us
              </Link>
            </div>
          </section>

          {lightbox && (
            <div onClick={() => setLightbox(null)}
              className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-6 cursor-zoom-out">
              <img src={lightbox} alt="" className="max-h-full max-w-full rounded-lg" />
            </div>
          )}
        </>
      )}

      <Footer />
    </div>
  );
};

export default OurImpactDetail;
