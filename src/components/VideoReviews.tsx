import { useState } from "react";
import { Play, X, Maximize2, Star } from "lucide-react";
import { useVideoReviews, VideoReviewRow } from "@/hooks/useVideoReviews";

export const toEmbed = (url: string) => {
  const yt = (url || "").match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = (url || "").match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return url;
};
export const thumbFor = (v: Pick<VideoReviewRow, "video_url" | "thumbnail_url">) => {
  if (v?.thumbnail_url) return v.thumbnail_url;
  const yt = (v?.video_url || "").match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]+)/);
  return yt ? `https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg` : "";
};
export const isDirectVideo = (url: string) => /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url || "");

/** Interactive grid of video review cards with a full-screen player modal. */
export const VideoReviewGrid = ({ videos }: { videos: VideoReviewRow[] }) => {
  const [open, setOpen] = useState<VideoReviewRow | null>(null);

  const goFullscreen = () => {
    const el = document.getElementById("video-modal-player");
    if (el?.requestFullscreen) el.requestFullscreen();
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
        {(videos ?? []).map((v) => {
          const thumb = thumbFor(v);
          return (
            <button
              key={v.id}
              onClick={() => setOpen(v)}
              className="group text-left rounded-2xl overflow-hidden bg-card border border-border shadow-sm hover:shadow-elevated transition-all"
            >
              <div className="relative aspect-video bg-muted overflow-hidden">
                {thumb ? (
                  <img
                    src={thumb}
                    alt={v.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    loading="lazy"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.visibility = "hidden"; }}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20" />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors">
                  <div className="h-14 w-14 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                    <Play className="h-6 w-6 text-primary ml-0.5" fill="currentColor" />
                  </div>
                </div>
              </div>
              <div className="p-4">
                <p className="font-display font-semibold text-foreground line-clamp-2">{v.title}</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="text-sm text-muted-foreground truncate">
                    {[v.client_name, v.destination].filter(Boolean).join(" · ")}
                  </p>
                  {v.rating ? (
                    <span className="inline-flex items-center gap-1 text-xs text-amber-500 shrink-0">
                      <Star className="h-3.5 w-3.5" fill="currentColor" />
                      {v.rating}
                    </span>
                  ) : null}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {open && (
        <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4" onClick={() => setOpen(null)}>
          <div className="absolute top-4 right-4 flex gap-2">
            {open.allow_fullscreen && (
              <button
                className="text-white h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
                onClick={(e) => { e.stopPropagation(); goFullscreen(); }}
                aria-label="Full screen"
                title="Full screen"
              >
                <Maximize2 className="h-5 w-5" />
              </button>
            )}
            <button
              className="text-white h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              onClick={() => setOpen(null)}
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div id="video-modal-player" className="w-full max-w-5xl aspect-video bg-black" onClick={(e) => e.stopPropagation()}>
            {isDirectVideo(open.video_url) ? (
              <video src={open.video_url} controls autoPlay className="w-full h-full" />
            ) : (
              <iframe
                src={toEmbed(open.video_url)}
                title={open.title}
                className="w-full h-full rounded-xl"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen={open.allow_fullscreen}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

// Legacy helpers kept for backwards compatibility with older admin fallbacks.
export interface VideoReview {
  id: string;
  url: string;
  caption: string;
  clientName: string;
}
const STORAGE_KEY = "video_reviews";
export const loadVideoReviews = (): VideoReview[] => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; }
};
export const saveVideoReviews = (list: VideoReview[]) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));

const VideoReviews = () => {
  const { videos } = useVideoReviews();
  if (!videos?.length) return null;

  return (
    <section className="py-20 lg:py-28 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="max-w-2xl mx-auto mb-10 md:mb-14 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-primary mb-3">Video Reviews</p>
          <h2 className="font-display text-[clamp(1.5rem,5vw,3rem)] md:text-4xl lg:text-5xl font-bold text-foreground text-balance leading-tight">
            Hear it straight from our travelers.
          </h2>
        </div>
        <VideoReviewGrid videos={videos} />
      </div>
    </section>
  );
};

export default VideoReviews;
