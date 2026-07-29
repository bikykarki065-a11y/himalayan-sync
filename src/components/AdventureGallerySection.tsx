import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Play, Images } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface GalleryItem {
  id: string;
  image_url: string;
  video_url: string | null;
  media_type: string;
  caption: string | null;
}

interface Props {
  adventureId: string;
  initialItems?: GalleryItem[];
}

const toEmbed = (url: string): string => {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return url;
};

const AdventureGallerySection = ({ adventureId, initialItems }: Props) => {
  const [items, setItems] = useState<GalleryItem[]>(initialItems || []);
  const [active, setActive] = useState<GalleryItem | null>(null);

  useEffect(() => {
    if (initialItems && initialItems.length) return;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await (supabase as any)
          .from("adventure_gallery")
          .select("id, image_url, video_url, media_type, caption")
          .eq("adventure_id", adventureId)
          .order("sort_order", { ascending: true });
        if (!cancelled && data) setItems(data as GalleryItem[]);
      } catch {
        /* table missing — render nothing */
      }
    })();
    return () => { cancelled = true; };
  }, [adventureId, initialItems]);

  if (!items.length) return null;

  // Asymmetric layout: featured first item large, the rest in a 2-col / 3-col grid
  const [hero, ...rest] = items;

  return (
    <section className="bg-background py-12 lg:py-16 border-b border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="font-body text-xs uppercase tracking-[0.3em] text-accent font-semibold mb-2 flex items-center gap-2">
              <Images className="h-3.5 w-3.5" /> Adventure Gallery
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
              Moments from the trail
            </h2>
          </div>
          <span className="text-xs text-muted-foreground font-body">{items.length} items</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-3 md:h-[480px]">
          {/* Hero — spans 2 cols 2 rows */}
          <button
            onClick={() => setActive(hero)}
            className="md:col-span-2 md:row-span-2 group relative overflow-hidden rounded-2xl bg-muted"
          >
            <img
              src={hero.image_url}
              alt={hero.caption || "Gallery"}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-70" />
            {hero.media_type === "video" && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                  <Play className="h-6 w-6 text-black fill-black ml-0.5" />
                </div>
              </div>
            )}
            {hero.caption && (
              <p className="absolute bottom-4 left-4 right-4 text-white font-body text-sm">{hero.caption}</p>
            )}
          </button>

          {rest.slice(0, 4).map((it) => (
            <button
              key={it.id}
              onClick={() => setActive(it)}
              className="group relative overflow-hidden rounded-2xl bg-muted aspect-square md:aspect-auto"
            >
              <img
                src={it.image_url}
                alt={it.caption || "Gallery"}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              {it.media_type === "video" && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center">
                    <Play className="h-4 w-4 text-black fill-black ml-0.5" />
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActive(null)}
          >
            <button
              onClick={() => setActive(null)}
              className="absolute top-6 right-6 text-white/80 hover:text-white"
              aria-label="Close"
            >
              <X className="h-7 w-7" />
            </button>
            <div className="max-w-6xl w-full" onClick={(e) => e.stopPropagation()}>
              {active.media_type === "video" && active.video_url ? (
                <div className="aspect-video w-full bg-black rounded-xl overflow-hidden">
                  <iframe
                    src={toEmbed(active.video_url)}
                    className="w-full h-full"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    title={active.caption || "Video"}
                  />
                </div>
              ) : (
                <img
                  src={active.image_url}
                  alt={active.caption || ""}
                  className="w-full max-h-[85vh] object-contain rounded-xl"
                />
              )}
              {active.caption && (
                <p className="text-center text-white/80 font-body mt-4 text-sm">{active.caption}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default AdventureGallerySection;
