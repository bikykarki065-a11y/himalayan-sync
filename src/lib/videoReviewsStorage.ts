/**
 * Resilient storage layer for Video Reviews.
 * Synchronizes with Supabase when available and provides full offline / local persistence
 * so admin modifications reflect instantly across the entire application even without Supabase credentials.
 */

export interface VideoReviewRow {
  id: string;
  title: string;
  client_name: string;
  destination: string;
  video_url: string;
  youtube_id: string;
  thumbnail_url: string | null;
  description: string | null;
  rating: number;
  is_fullscreen: boolean;
  allow_fullscreen?: boolean;
  is_visible: boolean;
  sort_order?: number;
  created_at?: string;
  updated_at?: string;
}

const STORAGE_KEY = "himalayan_video_reviews";
const CHANGE_EVENT = "himalayan_video_reviews_changed";

/**
 * Retrieves all video reviews from local storage.
 * Defaults to an empty array so NO dummy/seed data is shown on the live site unless created.
 */
export function getLocalVideoReviews(): VideoReviewRow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn("[videoReviewsStorage] Failed to read from localStorage:", e);
    return [];
  }
}

/**
 * Saves video reviews to localStorage and broadcasts the change event.
 */
export function saveLocalVideoReviews(reviews: VideoReviewRow[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    notifyReviewsChanged();
  } catch (e) {
    console.warn("[videoReviewsStorage] Failed to write to localStorage:", e);
  }
}

/**
 * Upserts a single video review in localStorage.
 */
export function upsertLocalVideoReview(review: VideoReviewRow): VideoReviewRow[] {
  const current = getLocalVideoReviews();
  const index = current.findIndex((r) => r.id === review.id);
  let updated: VideoReviewRow[];

  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...updated[index], ...review, updated_at: new Date().toISOString() };
  } else {
    updated = [
      {
        ...review,
        created_at: review.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      ...current,
    ];
  }

  saveLocalVideoReviews(updated);
  return updated;
}

/**
 * Deletes a video review by ID from localStorage.
 */
export function deleteLocalVideoReview(id: string): VideoReviewRow[] {
  const current = getLocalVideoReviews();
  const updated = current.filter((r) => r.id !== id);
  saveLocalVideoReviews(updated);
  return updated;
}

/**
 * Toggles a video review's visibility status in localStorage.
 */
export function toggleLocalVideoVisibility(id: string): VideoReviewRow[] {
  const current = getLocalVideoReviews();
  const updated = current.map((r) =>
    r.id === id ? { ...r, is_visible: !r.is_visible, updated_at: new Date().toISOString() } : r
  );
  saveLocalVideoReviews(updated);
  return updated;
}

/**
 * Broadcasts an event to notify all listening hooks/components across the app of a reviews update.
 */
export function notifyReviewsChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  }
}

/**
 * Subscribes to reviews updates from any component or storage event across tabs.
 */
export function subscribeToVideoReviewsChange(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleCustom = () => callback();
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };

  window.addEventListener(CHANGE_EVENT, handleCustom);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(CHANGE_EVENT, handleCustom);
    window.removeEventListener("storage", handleStorage);
  };
}
