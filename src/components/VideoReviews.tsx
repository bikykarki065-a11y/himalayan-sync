import { useState, useRef, useEffect } from "react";
import {
  Play, Pause, Volume2, VolumeX, X, Maximize2, Star, Video,
  MapPin, Quote, ShieldCheck
} from "lucide-react";
import { useVideoReviews, VideoReviewRow } from "@/hooks/useVideoReviews";
import {
  extractYouTubeId,
  getYouTubeThumbnail,
  getYouTubeEmbedUrl,
  isDirectVideo,
  resolveEmbedUrl
} from "@/lib/youtube";

export const thumbFor = (v: Pick<VideoReviewRow, "video_url" | "thumbnail_url" | "youtube_id">): string => {
  if (v.thumbnail_url) return v.thumbnail_url;
  const ytId = v.youtube_id || extractYouTubeId(v.video_url);
  if (ytId) return getYouTubeThumbnail(ytId, "maxres");
  return "/himalayan-sync photo/Ama Dablam Expedition 1.jpg";
};

export const toEmbed = (url: string, allowFullscreen: boolean = true): string => {
  return resolveEmbedUrl(url, allowFullscreen);
};

/**
 * Interactive grid of video review cards showing exclusively admin-managed, published video reviews.
 */
export const VideoReviewGrid = ({ videos }: { videos: VideoReviewRow[] }) => {
  const [activeVideo, setActiveVideo] = useState<VideoReviewRow | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Strictly render admin-managed published videos, no hardcoded dummy items
  const displayList = (videos || []).filter((v) => v && v.is_visible);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveVideo(null);
      }
    };
    if (activeVideo) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [activeVideo]);

  const goFullscreen = () => {
    const el = document.getElementById("video-modal-player-container");
    if (el) {
      if (!document.fullscreenElement) {
        el.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  if (displayList.length === 0) {
    return (
      <div className="max-w-lg mx-auto text-center py-14 px-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 border border-blue-100">
          <Video className="h-7 w-7" />
        </div>
        <h3 className="font-display font-bold text-slate-900 text-lg mb-1.5">
          No Video Reviews Published Yet
        </h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
          Authentic traveler stories and trail videos managed from the admin panel will appear here once published.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {displayList.map((v) => {
          const thumb = thumbFor(v);
          const ytId = v.youtube_id || extractYouTubeId(v.video_url);

          return (
            <div
              key={v.id}
              onClick={() => {
                setActiveVideo(v);
                setIsPlaying(true);
                setIsMuted(false);
              }}
              className="group cursor-pointer rounded-3xl overflow-hidden bg-white border border-slate-200 hover:border-blue-400 shadow-md hover:shadow-2xl transition-all duration-300 flex flex-col transform hover:-translate-y-1"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-video bg-slate-900 overflow-hidden w-full">
                <img
                  src={thumb}
                  alt={v.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      "/himalayan-sync photo/Ama Dablam Expedition 1.jpg";
                  }}
                />

                {/* Dark Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-black/20 to-transparent group-hover:from-slate-950/60 transition-colors" />

                {/* Center Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-16 w-16 rounded-full bg-blue-600/90 text-white flex items-center justify-center shadow-2xl backdrop-blur-md group-hover:scale-115 group-hover:bg-blue-600 transition-all duration-300 ring-4 ring-white/30">
                    <Play className="h-7 w-7 ml-1 fill-white" />
                  </div>
                </div>

                {/* Top Destination Badge */}
                {v.destination && (
                  <div className="absolute top-3 left-3">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-black/60 backdrop-blur-md text-white px-2.5 py-1 rounded-full border border-white/20">
                      <MapPin className="h-3 w-3 text-blue-400" /> {v.destination}
                    </span>
                  </div>
                )}

                {/* Bottom Verified Traveler Tag */}
                <div className="absolute bottom-3 right-3">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-500/90 text-white px-2 py-0.5 rounded-full shadow">
                    <ShieldCheck className="h-3 w-3" /> Verified Trekker
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-display font-bold text-slate-900 text-lg md:text-xl line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
                    {v.title}
                  </h3>

                  <p className="text-xs font-semibold text-blue-600 mt-1.5 flex items-center gap-1">
                    <span>{v.client_name}</span>
                    {v.destination && <span className="text-slate-400">• {v.destination}</span>}
                  </p>

                  {/* Narrative Excerpt entered by Admin */}
                  {v.description && (
                    <p className="text-xs text-slate-600 mt-2.5 line-clamp-3 leading-relaxed">
                      {v.description}
                    </p>
                  )}
                </div>

                {/* Card Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(v.rating || 5)].map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                    <span className="text-xs font-bold text-slate-700 ml-1">
                      {v.rating || 5}.0
                    </span>
                  </div>

                  <span className="text-xs font-bold text-blue-600 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1">
                    Watch Story →
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ══════════════ LIGHTBOX VIDEO MODAL ══════════════ */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={() => setActiveVideo(null)}
        >
          <div
            id="video-modal-player-container"
            className="relative w-full max-w-4xl bg-black rounded-3xl overflow-hidden border border-white/10 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Controls Bar */}
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-b from-black/90 to-transparent z-20">
              <div className="min-w-0 pr-4">
                <p className="font-display font-bold text-white text-base md:text-lg truncate">
                  {activeVideo.title}
                </p>
                <p className="text-xs text-slate-400 truncate">
                  {activeVideo.client_name} • {activeVideo.destination}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isDirectVideo(activeVideo.video_url) && (
                  <button
                    onClick={toggleMute}
                    className="text-white h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                    aria-label="Toggle Sound"
                    title={isMuted ? "Unmute" : "Mute"}
                  >
                    {isMuted ? (
                      <VolumeX className="h-4 w-4 text-red-400" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-emerald-400" />
                    )}
                  </button>
                )}

                {(activeVideo.is_fullscreen ?? activeVideo.allow_fullscreen ?? true) && (
                  <button
                    onClick={goFullscreen}
                    className="text-white h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                    aria-label="Full screen"
                    title="Toggle Fullscreen"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                )}

                <button
                  onClick={() => setActiveVideo(null)}
                  className="text-white h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                  aria-label="Close"
                  title="Close modal (Esc)"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Video Player Frame */}
            <div className="w-full aspect-video bg-black relative flex items-center justify-center">
              {isDirectVideo(activeVideo.video_url) ? (
                <div className="relative w-full h-full flex items-center justify-center bg-black">
                  <video
                    ref={videoRef}
                    src={activeVideo.video_url}
                    autoPlay
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                    poster={thumbFor(activeVideo)}
                  />
                  {!isPlaying && (
                    <button
                      onClick={togglePlay}
                      className="absolute inset-0 flex items-center justify-center bg-black/40"
                    >
                      <div className="h-20 w-20 rounded-full bg-white/90 flex items-center justify-center shadow-2xl">
                        <Play className="h-10 w-10 text-blue-600 ml-1" fill="currentColor" />
                      </div>
                    </button>
                  )}
                </div>
              ) : (
                <iframe
                  src={
                    activeVideo.youtube_id
                      ? getYouTubeEmbedUrl(
                          activeVideo.youtube_id,
                          activeVideo.is_fullscreen ?? activeVideo.allow_fullscreen ?? true,
                          true
                        )
                      : resolveEmbedUrl(
                          activeVideo.video_url,
                          activeVideo.is_fullscreen ?? activeVideo.allow_fullscreen ?? true
                        )
                  }
                  title={activeVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen={activeVideo.is_fullscreen ?? activeVideo.allow_fullscreen ?? true}
                />
              )}
            </div>

            {/* Bottom Caption Excerpt in modal */}
            {activeVideo.description && (
              <div className="p-4 bg-slate-900 border-t border-slate-800 text-xs text-slate-300 leading-relaxed">
                <Quote className="h-4 w-4 text-blue-400 inline mr-1 -mt-1" />
                {activeVideo.description}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

/**
 * Public Video Reviews Section Component for the Homepage
 */
export const VideoReviews = () => {
  const { videos, loading } = useVideoReviews(true);

  return (
    <section id="video-reviews" className="py-20 lg:py-28 bg-slate-50 scroll-mt-24 border-y border-slate-200">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="max-w-3xl mx-auto mb-12 md:mb-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4 border border-blue-200">
            <Video className="h-4 w-4" /> Real Traveler Experiences
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
            Hear it straight from our travelers.
          </h2>
          <p className="text-slate-600 text-base md:text-lg leading-relaxed">
            Watch authentic video testimonials from adventurers who crossed high passes and stood before Himalayan giants with Himalayan Sync.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-video rounded-3xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <VideoReviewGrid videos={videos} />
        )}
      </div>
    </section>
  );
};

export default VideoReviews;
