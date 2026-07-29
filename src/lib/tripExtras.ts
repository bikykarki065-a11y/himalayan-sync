// Local-storage backed "extras" for an adventure record.
// These fields aren't necessarily present in the Supabase schema, so the admin
// 9-tab editor persists them in the browser keyed by adventure slug/id.

export interface ItineraryDay {
  day: number;
  title: string;
  distance?: string;
  detail: string;
}

export interface AvailabilityWindow {
  startDate: string;   // ISO yyyy-mm-dd
  endDate: string;
  status: "open" | "limited" | "sold_out" | "blocked";
  priceUSD?: number;
  notes?: string;
}

export interface FAQEntry {
  q: string;
  a: string;
}

export interface ReviewEntry {
  author: string;
  country?: string;
  rating: number;
  date?: string;
  body: string;
}

export interface TripExtras {
  availability: AvailabilityWindow[];
  includes: string[];
  excludes: string[];
  itinerary: ItineraryDay[];
  equipment: string[];
  tripMapUrl: string;
  tripMapNotes: string;
  faqs: FAQEntry[];
  reviews: ReviewEntry[];
  galleryUrls: string[];
  /** 5 distinct slots powering the asymmetric hero grid: [main, grid1, grid2, grid3, grid4] */
  heroImages: string[];
}

export const defaultTripExtras = (): TripExtras => ({
  availability: [],
  includes: [],
  excludes: [],
  itinerary: [],
  equipment: [],
  tripMapUrl: "",
  tripMapNotes: "",
  faqs: [],
  reviews: [],
  galleryUrls: [],
  heroImages: ["", "", "", "", ""],
});

const KEY = (idOrSlug: string) => `tripExtras:${idOrSlug}`;

export const loadTripExtras = (idOrSlug: string): TripExtras => {
  try {
    const raw = localStorage.getItem(KEY(idOrSlug));
    const base = defaultTripExtras();
    if (!raw) return base;
    const parsed = { ...base, ...JSON.parse(raw) } as TripExtras;
    const arr = Array.isArray(parsed.heroImages) ? parsed.heroImages.slice(0, 5) : [];
    parsed.heroImages = [...arr, ...Array(Math.max(0, 5 - arr.length)).fill("")];
    return parsed;
  } catch {
    return defaultTripExtras();
  }
};

export const saveTripExtras = (idOrSlug: string, extras: TripExtras) => {
  try {
    localStorage.setItem(KEY(idOrSlug), JSON.stringify(extras));
  } catch {
    /* quota exceeded — silent */
  }
};
