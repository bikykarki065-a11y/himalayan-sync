import { supabase } from "@/integrations/supabase/client";

export interface GalleryPhotoItem {
  id?: string;
  url: string;
  caption: string;
}

export interface DaySummaryItem {
  day: number;
  title: string;
  altitude: string;
}

export interface DetailedItineraryItem {
  id?: string;
  day: number;
  title: string;
  altitude: string;
  duration: string;
  distance: string;
  description: string;
}

export interface TrekCustomData {
  slug: string;
  overview_text?: string;
  gallery: GalleryPhotoItem[];
  daySummaries: DaySummaryItem[];
  itinerary: DetailedItineraryItem[];
  updatedAt?: string;
}

const STORAGE_PREFIX = "himalayan_trek_custom_";
const EVENT_NAME = "himalayan_trek_updated";

/**
 * Reads customized trek gallery, dual itinerary, and overview from local storage.
 */
export function getLocalTrekData(slug: string): TrekCustomData | null {
  if (typeof window === "undefined" || !slug) return null;
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${slug}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.warn("[trekManagerStorage] Failed reading local trek data:", e);
    return null;
  }
}

/**
 * Saves customized trek gallery, dual itinerary, and overview to both localStorage and Supabase.
 */
export async function saveTrekData(
  slug: string,
  data: {
    overview_text?: string;
    gallery: GalleryPhotoItem[];
    daySummaries: DaySummaryItem[];
    itinerary: DetailedItineraryItem[];
  }
): Promise<{ success: boolean; error?: string }> {
  if (!slug) return { success: false, error: "Missing trek slug" };

  const customRecord: TrekCustomData = {
    slug,
    overview_text: data.overview_text ?? "",
    gallery: data.gallery || [],
    daySummaries: data.daySummaries || [],
    itinerary: data.itinerary || [],
    updatedAt: new Date().toISOString(),
  };

  // 1. Immediately persist locally for zero-latency UI updates
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${slug}`, JSON.stringify(customRecord));
      window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { slug } }));
    } catch (e) {
      console.warn("[trekManagerStorage] LocalStorage quota error:", e);
    }
  }

  // 2. Persist to Supabase
  try {
    const payload = {
      overview_text: customRecord.overview_text,
      gallery: customRecord.gallery,
      itinerary: customRecord.itinerary,
      day_summaries: customRecord.daySummaries,
      updated_at: new Date().toISOString(),
    };

    // Update adventures table
    const { error: advError } = await (supabase.from as any)("adventures")
      .update(payload)
      .eq("slug", slug);

    // Also upsert in treks table
    await (supabase.from as any)("treks")
      .upsert(
        {
          slug,
          title: slug.replace(/-/g, " "),
          overview_text: customRecord.overview_text,
          gallery: customRecord.gallery,
          itinerary: customRecord.itinerary,
          day_summaries: customRecord.daySummaries,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "slug" }
      )
      .catch(() => {});

    if (advError) {
      console.info("[trekManagerStorage] Saved locally (Supabase notice):", advError.message);
      return { success: true };
    }

    return { success: true };
  } catch (err: any) {
    console.info("[trekManagerStorage] Saved locally (Supabase offline):", err?.message);
    return { success: true };
  }
}

/**
 * Fetches customized trek data from Supabase, falling back to localStorage.
 */
export async function fetchTrekData(slug: string): Promise<TrekCustomData | null> {
  const local = getLocalTrekData(slug);

  try {
    // 1. Try adventures table
    const { data, error } = await (supabase.from as any)("adventures")
      .select("overview_text, gallery, itinerary, day_summaries, updated_at")
      .eq("slug", slug)
      .maybeSingle();

    if (!error && data) {
      const hasDbGallery = Array.isArray(data.gallery) && data.gallery.length > 0;
      const hasDbItinerary = Array.isArray(data.itinerary) && data.itinerary.length > 0;
      const hasDbDays = Array.isArray(data.day_summaries) && data.day_summaries.length > 0;
      const hasDbOverview = typeof data.overview_text === "string" && data.overview_text.length > 0;

      if (hasDbGallery || hasDbItinerary || hasDbDays || hasDbOverview) {
        const fromDb: TrekCustomData = {
          slug,
          overview_text: data.overview_text ?? local?.overview_text ?? "",
          gallery: data.gallery || local?.gallery || [],
          daySummaries: data.day_summaries || local?.daySummaries || [],
          itinerary: data.itinerary || local?.itinerary || [],
          updatedAt: data.updated_at,
        };

        if (typeof window !== "undefined") {
          localStorage.setItem(`${STORAGE_PREFIX}${slug}`, JSON.stringify(fromDb));
        }

        return fromDb;
      }
    }

    // 2. Fallback to treks table
    const { data: trekRow } = await (supabase.from as any)("treks")
      .select("overview_text, gallery, itinerary, day_summaries, updated_at")
      .eq("slug", slug)
      .maybeSingle();

    if (trekRow) {
      const fromTreks: TrekCustomData = {
        slug,
        overview_text: trekRow.overview_text ?? local?.overview_text ?? "",
        gallery: trekRow.gallery || local?.gallery || [],
        daySummaries: trekRow.day_summaries || local?.daySummaries || [],
        itinerary: trekRow.itinerary || local?.itinerary || [],
        updatedAt: trekRow.updated_at,
      };
      if (typeof window !== "undefined") {
        localStorage.setItem(`${STORAGE_PREFIX}${slug}`, JSON.stringify(fromTreks));
      }
      return fromTreks;
    }
  } catch (e) {
    // Network offline, use local
  }

  return local;
}

/**
 * Subscribes to live updates for a specific trek slug.
 */
export function subscribeToTrekUpdates(slug: string, callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleCustom = (e: Event) => {
    const customEvent = e as CustomEvent;
    if (!customEvent.detail || customEvent.detail.slug === slug) {
      callback();
    }
  };

  const handleStorage = (e: StorageEvent) => {
    if (e.key === `${STORAGE_PREFIX}${slug}`) {
      callback();
    }
  };

  window.addEventListener(EVENT_NAME, handleCustom);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(EVENT_NAME, handleCustom);
    window.removeEventListener("storage", handleStorage);
  };
}
