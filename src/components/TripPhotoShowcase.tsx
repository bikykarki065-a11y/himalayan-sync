import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import HeroPhotoGrid from "@/components/HeroPhotoGrid";
import Lightbox from "@/components/Lightbox";

import heliLandingAsset from "@/assets/heli-landing.jpg.asset.json";
import heliOverHimalayasAsset from "@/assets/heli-over-himalayas.jpg.asset.json";
import luklaAirportAsset from "@/assets/lukla-airport.jpg.asset.json";
import thameVillageAsset from "@/assets/thame-village.jpg.asset.json";
import ebcStoneAsset from "@/assets/ebc-stone.jpg.asset.json";

import trekEverest from "@/assets/trek-everest.jpg";
import trekEbcHero from "@/assets/trek-ebc-hero.jpg";
import trekGokyo from "@/assets/trek-gokyo.jpg";
import trekAnnapurna from "@/assets/trek-annapurna.jpg";
import trekLangtang from "@/assets/trek-langtang.jpg";

/** Graceful high-res Himalayan fallback used when nothing else exists. */
const STOCK_FALLBACK = [trekEverest, trekEbcHero, trekGokyo, trekAnnapurna, trekLangtang];


/** Curated defaults for signature trips (used only until an admin uploads photos). */
const SLUG_DEFAULT_GALLERIES: Record<string, string[]> = {
  "everest-view-heli-trek": [
    heliLandingAsset.url,      // 1. Heli landing on mountain pad
    ebcStoneAsset.url,         // 2. Group at Everest Base Camp marker
    luklaAirportAsset.url,     // 3. Lukla airport runway view
    thameVillageAsset.url,     // 4. Himalayan valley village aerial view
    heliOverHimalayasAsset.url,// 5. Red helicopter near a snowy peak
  ],
};

const normalize = (s: string) =>
  (s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

interface Props {
  slug: string;
  title: string;
  /** Hero image already resolved by the page, used as a last-resort filler. */
  heroImage?: string;
}

/**
 * Airbnb-style 5-photo grid + full-screen lightbox for a trip/trek.
 * Source priority: adventure_gallery rows → adventures.gallery_images column →
 * curated slug defaults → Himalayan stock photos.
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
            .filter((r: any) => r?.image_url && r?.media_type !== "video")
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
            (u) => typeof u === "string" && u.length > 0,
          );
        }
        if (!images.length && (adv?.thumbnail_url || adv?.main_image)) {
          images = [adv.thumbnail_url || adv.main_image];
        }

        if (!cancelled) {
          setDbImages(images);
          setCaptions(caps);
        }
      } catch {
        /* offline / table missing — fall back below */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const images = useMemo(() => {
    const slugDefault =
      SLUG_DEFAULT_GALLERIES[normalize(slug)] ||
      SLUG_DEFAULT_GALLERIES[normalize(title).replace(/-\d+-days?$/, "")];

    // Photos saved from Admin > Trek Cards > Edit > 5-Photo Gallery Manager.
    let adminHero: string[] = [];
    try {
      const raw = localStorage.getItem(`tripExtras:${slug}`);
      const parsed = raw ? JSON.parse(raw) : null;
      adminHero = Array.isArray(parsed?.heroImages)
        ? parsed.heroImages.filter((u: unknown) => typeof u === "string" && u.length > 0)
        : [];
    } catch { /* ignore malformed local data */ }

    const base =
      adminHero.length >= 2
        ? adminHero
        : dbImages.length >= 2
          ? dbImages
          : slugDefault
            ? slugDefault
            : [...(heroImage ? [heroImage] : []), ...adminHero, ...dbImages, ...STOCK_FALLBACK];

    const pool = Array.from(new Set(base.filter(Boolean)));
    // Ensure at least 5 slots for the grid
    while (pool.length < 5) pool.push(STOCK_FALLBACK[pool.length % STOCK_FALLBACK.length]);
    return pool;
  }, [dbImages, slug, title, heroImage]);


  const gridImages = images.slice(0, 5);

  return (
    <section className="bg-background py-8 md:py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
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
