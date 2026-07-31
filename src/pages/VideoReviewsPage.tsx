import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { VideoReviewGrid } from "@/components/VideoReviews";
import { useVideoReviews } from "@/hooks/useVideoReviews";

const VideoReviewsPage = () => {
  const { videos, loading } = useVideoReviews();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 pt-32 pb-16 text-white">
        <div className="container mx-auto px-6 lg:px-8 max-w-4xl">
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-300 mb-3">Company</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight mb-4">Video Reviews</h1>
          <p className="text-lg text-white/70">
            Real stories from travellers who trekked the Himalaya with Himalayan Sync. Tap any card to
            watch full screen.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 lg:px-8 py-14 lg:py-20">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-video rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : videos?.length ? (
          <VideoReviewGrid videos={videos} />
        ) : (
          <div className="max-w-xl mx-auto text-center py-16">
            <h2 className="font-display text-xl font-bold text-foreground mb-2">No video reviews yet</h2>
            <p className="text-muted-foreground text-sm">
              We're collecting fresh trail footage from our travellers. Check back soon.
            </p>
          </div>
        )}
      </section>

      <WhatsAppButton />
      <Footer />
    </div>
  );
};

export default VideoReviewsPage;
