import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import HeroPhotoGrid from "@/components/HeroPhotoGrid";
import Lightbox from "@/components/Lightbox";
import { getMountainCardPhotos } from "@/data/babaGalleries";

import trekEverest from "@/assets/trek-everest.jpg";
import trekEbcHero from "@/assets/trek-ebc-hero.jpg";
import trekGokyo from "@/assets/trek-gokyo.jpg";
import trekAnnapurna from "@/assets/trek-annapurna.jpg";
import trekLangtang from "@/assets/trek-langtang.jpg";

/** Graceful high-res Himalayan fallback used when nothing else exists. */
const STOCK_FALLBACK = [
  trekEverest,
  trekEbcHero,
  trekGokyo,
  trekAnnapurna,
  trekLangtang,
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1486911278844-a81c5267e227?auto=format&fit=crop&w=1600&q=80",
];

const isCleanPhotoUrl = (url: string): boolean => {
  if (!url || typeof url !== "string") return false;
  const lower = url.toLowerCase();
  if (lower.endsWith(".json") || lower.endsWith(".svg") || lower.includes("asset.json") || lower.includes("__l5e")) return false;
  if (lower.includes("qr") || lower.includes("logo") || lower.includes("watermark") || lower.includes("promo")) return false;
  return true;
};

interface Props {
  slug: string;
  title: string;
  heroImage?: string;
}

/**
 * Airbnb-style 5-photo grid + full-screen lightbox for a trip/trek.
 */
const TripPhotoShowcase = ({ slug, title, heroImage }: Props) => {
  const [dbImages, setDbImages] = useState<string[]>([]);
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: adv } = await (supabase as any)
          .from("adventures")
          .select("*")
          .eq("slug", slug)
          .maybeSingle();

        let images: string[] = [];
        const caps: Record<string, string> = {};

        if (adv?.id) {
          const { data: rows } = await (supabase as any)
            .from("adventure_gallery")
            .select("image_url, media_type, caption, sort_order")
            .eq("adventure_id", adv.id)
            .order("sort_order", { ascending: true });
          images = (rows || [])
            .filter((r: any) => r?.image_url && r?.media_type !== "video" && isCleanPhotoUrl(r.image_url))
            .map((r: any) => {
              if (r.caption) caps[r.image_url] = r.caption;
              return r.image_url as string;
            });
        }

        const colGallery = Array.isArray(adv?.gallery_urls)
          ? adv.gallery_urls
          : Array.isArray(adv?.gallery_images)
            ? adv.gallery_images
            : [];
        if (!images.length && colGallery.length) {
          images = (colGallery as any[]).filter(
            (u) => typeof u === "string" && isCleanPhotoUrl(u),
          );
        }
        if (!images.length && (adv?.thumbnail_url || adv?.main_image)) {
          const mainImg = adv.thumbnail_url || adv.main_image;
          if (isCleanPhotoUrl(mainImg)) images = [mainImg];
        }

        if (!cancelled) {
          setDbImages(images);
          setCaptions(caps);
        }
      } catch {
        /* offline / table missing */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const images = useMemo(() => {
    const babaPhotos = getMountainCardPhotos(slug, heroImage).filter(isCleanPhotoUrl);

    let adminHero: string[] = [];
    try {
      const raw = localStorage.getItem(`tripExtras:${slug}`);
      const parsed = raw ? JSON.parse(raw) : null;
      adminHero = Array.isArray(parsed?.heroImages)
        ? parsed.heroImages.filter((u: unknown) => typeof u === "string" && isCleanPhotoUrl(u as string))
        : [];
    } catch { /* ignore malformed local data */ }

    const base =
      adminHero.length >= 2
        ? adminHero
        : dbImages.length >= 2
          ? dbImages
          : babaPhotos;

    const pool = Array.from(new Set(base.filter(isCleanPhotoUrl)));
    while (pool.length < 5) {
      const nextFallback = STOCK_FALLBACK[pool.length % STOCK_FALLBACK.length];
      if (!pool.includes(nextFallback)) pool.push(nextFallback);
    }
    return pool;
  }, [dbImages, slug, heroImage]);

  const gridImages = images.slice(0, 5);

  return (
    <section className="bg-background py-6 md:py-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-h-[480px] md:max-h-[520px] w-full overflow-hidden rounded-2xl">
        <HeroPhotoGrid
          images={gridImages}
          alt={title}
          onOpen={(i) => setIndex(i)}
          onSeeAll={() => setIndex(0)}
        />
      </div>

      <Lightbox
        items={images.map((src) => ({ src, title, caption: captions?.[src] ?? null }))}
        index={index}
        onClose={() => setIndex(null)}
        onNavigate={(i) => setIndex(i)}
      />
    </section>
  );
};

export default TripPhotoShowcase;
