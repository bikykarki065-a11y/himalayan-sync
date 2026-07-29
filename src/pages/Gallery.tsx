import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Image as ImageIcon, Film, Layers, Play } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import trekEbc from "@/assets/trek-ebc-gallery-1.jpg";
import trekEbc2 from "@/assets/trek-ebc-gallery-2.jpg";
import trekEbc3 from "@/assets/trek-ebc-gallery-3.jpg";
import trekAnnapurna from "@/assets/trek-annapurna.jpg";
import trekLangtang from "@/assets/trek-langtang.jpg";
import trekManaslu from "@/assets/trek-manaslu.jpg";
import trekMustang from "@/assets/trek-mustang.jpg";
import trekIslandPeak from "@/assets/trek-island-peak.jpg";

type TabKey = "all" | "image" | "video";

interface MediaItem {
  id: string;
  image_url: string;
  video_url: string | null;
  media_type: "image" | "video";
  caption: string | null;
}

const FALLBACK_ITEMS: MediaItem[] = [
  { id: "f1", image_url: trekEbc, video_url: null, media_type: "image", caption: "Everest Base Camp" },
  { id: "f2", image_url: trekAnnapurna, video_url: null, media_type: "image", caption: "Annapurna Circuit" },
  { id: "f3", image_url: trekLangtang, video_url: null, media_type: "image", caption: "Langtang Valley" },
  { id: "f4", image_url: trekManaslu, video_url: null, media_type: "image", caption: "Manaslu Circuit" },
  { id: "f5", image_url: trekMustang, video_url: null, media_type: "image", caption: "Upper Mustang" },
  { id: "f6", image_url: trekIslandPeak, video_url: null, media_type: "image", caption: "Island Peak" },
  { id: "f7", image_url: trekEbc2, video_url: null, media_type: "image", caption: "Sherpa Country" },
  { id: "f8", image_url: trekEbc3, video_url: null, media_type: "image", caption: "Khumbu Glacier" },
  {
    id: "fv1",
    image_url: "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    video_url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    media_type: "video",
    caption: "Trek Highlights Reel",
  },
];

const CACHE_KEY = "himalayan_gallery_cache_v1";

const toEmbed = (url: string): string => {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return url;
};

const Gallery = () => {
  const [items, setItems] = useState<MediaItem[]>(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch { /* noop */ }
    return FALLBACK_ITEMS;
  });
  const [tab, setTab] = useState<TabKey>("all");
  const [active, setActive] = useState<MediaItem | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase
          .from("adventure_gallery")
          .select("id, image_url, video_url, media_type, caption")
          .order("created_at", { ascending: false })
          .limit(60);
        if (error) throw error;
        if (data && data.length) {
          const normalized: MediaItem[] = data.map((d: any) => ({
            id: d.id,
            image_url: d.image_url,
            video_url: d.video_url,
            media_type: d.media_type === "video" ? "video" : "image",
            caption: d.caption,
          }));
          setItems(normalized);
          try { localStorage.setItem(CACHE_KEY, JSON.stringify(normalized)); } catch { /* noop */ }
        }
      } catch {
        // network/RLS error → keep cached or fallback items
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    if (tab === "all") return items;
    return items.filter((i) => i.media_type === tab);
  }, [items, tab]);

  const counts = useMemo(() => ({
    all: items.length,
    image: items.filter((i) => i.media_type === "image").length,
    video: items.filter((i) => i.media_type === "video").length,
  }), [items]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-10">
            <span className="font-body text-xs uppercase tracking-[0.4em] text-accent">Media Library</span>
            <h1 className="font-display text-5xl md:text-6xl font-light text-foreground mt-3">Gallery</h1>
            <p className="font-body text-base text-muted-foreground mt-4 max-w-2xl">
              Moments from the trail — high-altitude vistas, cultural encounters, and the people who make every journey unforgettable.
            </p>
          </div>

          <div className="flex items-center gap-6 border-b border-border mb-8">
            {([
              { k: "all", label: "All", icon: Layers, n: counts.all },
              { k: "image", label: "Photos", icon: ImageIcon, n: counts.image },
              { k: "video", label: "Videos", icon: Film, n: counts.video },
            ] as const).map(({ k, label, icon: Icon, n }) => {
              const isActive = tab === k;
              return (
                <button
                  key={k}
                  onClick={() => setTab(k as TabKey)}
                  className={`flex items-center gap-2 pb-3 text-sm font-medium border-b-2 transition-colors ${
                    isActive ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                  <span className="text-xs text-muted-foreground">{n}</span>
                </button>
              );
            })}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-24 text-muted-foreground font-body">No media yet.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((item, i) => (
                <motion.button
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(i * 0.04, 0.6) }}
                  onClick={() => setActive(item)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-muted text-left"
                >
                  <img
                    src={item.image_url}
                    alt={item.caption || "Gallery item"}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  {item.media_type === "video" && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-14 h-14 rounded-full bg-background/90 flex items-center justify-center shadow-lg">
                        <Play className="h-5 w-5 text-foreground fill-foreground ml-0.5" />
                      </div>
                    </div>
                  )}
                  {item.caption && (
                    <div className="absolute bottom-0 left-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="font-body text-sm text-background">{item.caption}</p>
                    </div>
                  )}
                </motion.button>
              ))}
            </div>
          )}
        </div>

        {active && (
          <div
            className="fixed inset-0 z-50 bg-foreground/90 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setActive(null)}
          >
            <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
              {active.media_type === "video" && active.video_url ? (
                <div className="aspect-video w-full bg-foreground rounded-lg overflow-hidden">
                  <iframe
                    src={toEmbed(active.video_url)}
                    className="w-full h-full"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    title={active.caption || "Video"}
                  />
                </div>
              ) : (
                <img src={active.image_url} alt={active.caption || ""} className="w-full max-h-[85vh] object-contain rounded-lg" />
              )}
              {active.caption && (
                <p className="text-center text-background/90 font-body mt-4 text-sm">{active.caption}</p>
              )}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Gallery;
