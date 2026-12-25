/**
 * Resilient storage and synchronization layer for Blog Articles.
 * Manages dual-write to Supabase and localStorage with offline fallback,
 * ensuring the Admin Panel and Public Blog views are fast, reliable, and in sync.
 */

export interface BlogItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string; // supports markdown or rich text HTML
  cover_image: string | null;
  read_time: string;
  author: string;
  is_published: boolean;
  published_at: string;
  created_at?: string;

  // Backward-compatibility properties
  cover?: string;
  body?: string;
  readTime?: string;
  date?: string;
}

const STORAGE_KEY = "himalayan_blogs";
const LEGACY_STORAGE_KEY = "hs_admin_blog_posts";
const CHANGE_EVENT = "himalayan_blogs_changed";

/**
 * Default starter articles loaded if no blogs exist yet in database or localStorage.
 */
export const DEFAULT_INITIAL_BLOGS: BlogItem[] = [
  {
    id: "blog-ebc-timing",
    slug: "best-time-to-trek-everest-base-camp",
    title: "Best Time to Trek Everest Base Camp",
    category: "Trekking Guide",
    excerpt: "A month-by-month guide to weather windows, crowd levels, and Lukla flight reliability.",
    content: `
<p>The Everest Base Camp trek is one of the most rewarding journeys in the Himalaya, but timing your trip well changes everything — from how clearly you see Ama Dablam at sunrise to whether your Lukla flight actually departs.</p>

<h2>Spring (March – May)</h2>
<p>Warm days, rhododendron blooms below 3,500 m, and the most stable Lukla flight schedule of the year. Trails are vibrant with expedition teams preparing for peak climbing season from early April onward.</p>

<h2>Autumn (Late September – November)</h2>
<p>The classic trekking window: crystal-clear post-monsoon skies, comfortable daytime temperatures, and unobstructed panorama vistas across the Khumbu valley.</p>

<h2>Winter (December – February)</h2>
<p>Crisp empty trails, deep cold above 4,000 m, and frequent Lukla flight delays. Recommended for experienced trekkers equipped with high-grade cold-weather sleeping gear.</p>

<h2>Monsoon (June – Early September)</h2>
<p>Rain below 3,000 m, lush green valleys, and fewer crowds, but cloud obscuration and highly unreliable flight operations.</p>
    `.trim(),
    cover_image: "https://images.unsplash.com/photo-1486911278844-a81c5267e227?auto=format&fit=crop&w=1920&q=80",
    read_time: "6 min read",
    author: "Himalayan Sync Team",
    is_published: true,
    published_at: "2026-05-12T00:00:00.000Z",
    created_at: "2026-05-12T00:00:00.000Z",
  },
  {
    id: "blog-annapurna-packing",
    slug: "complete-packing-list-for-the-annapurna-circuit",
    title: "Complete Packing List for the Annapurna Circuit",
    category: "Preparation",
    excerpt: "What to bring, what to rent in Kathmandu, and essential equipment to cross Thorong La pass.",
    content: `
<p>The Annapurna Circuit crosses everything from sub-tropical river valleys to the 5,416 m Thorong La pass. Your pack must be versatile enough to handle a 20°C temperature swing in a single day.</p>

<h2>Layering System</h2>
<p>Merino wool base layer, breathable fleece mid-layer, down jacket with high fill-power, and a durable windproof/waterproof hardshell. Avoid cotton entirely.</p>

<h2>What to Rent in Kathmandu</h2>
<p>Heavy down parkas and -20°C four-season sleeping bags can be easily rented in Thamel for a fraction of the cost, saving luggage weight on your flight into Nepal.</p>

<h2>Footwear & Trekking Poles</h2>
<p>Broken-in waterproof hiking boots, moisture-wicking wool socks, and sturdy telescoping trekking poles to protect knees during steep descents into Muktinath.</p>
    `.trim(),
    cover_image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=80",
    read_time: "8 min read",
    author: "Pasang Sherpa",
    is_published: true,
    published_at: "2026-04-28T00:00:00.000Z",
    created_at: "2026-04-28T00:00:00.000Z",
  },
  {
    id: "blog-altitude-sickness",
    slug: "altitude-sickness-prevention-and-on-trail-response",
    title: "Altitude Sickness: Prevention & On-Trail Response",
    category: "Safety",
    excerpt: "Acclimatisation schedules, key warning signs, hydration, and when to descend immediately.",
    content: `
<p>Altitude illness is the single biggest medical concern on high Himalayan routes. Fortunately, with disciplined pacing, adequate hydration, and acclimatisation days, it is largely preventable.</p>

<h2>The Golden Rules of Acclimatisation</h2>
<p>Above 3,000 meters, limit your sleeping elevation gain to no more than 400–500 meters per day, and always schedule an active acclimatisation rest day every 1,000 meters.</p>

<h2>Recognizing Early Acute Mountain Sickness (AMS)</h2>
<p>Early symptoms include persistent dull headaches, mild nausea, loss of appetite, and restless sleep. If symptoms occur, rest and monitor — never ascend with active symptoms.</p>

<h2>Severe Red Flags (HAPE & HACE)</h2>
<p>Loss of physical coordination, severe breathlessness at rest, persistent coughing, or disorientation indicate medical emergencies. Immediate descent is mandatory.</p>
    `.trim(),
    cover_image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=80",
    read_time: "5 min read",
    author: "Dr. Rachel Higgins",
    is_published: true,
    published_at: "2026-04-09T00:00:00.000Z",
    created_at: "2026-04-09T00:00:00.000Z",
  },
];

/**
 * Normalizes any blog object ensuring all fields and backward-compatible aliases exist.
 */
export function normalizeBlogItem(raw: any): BlogItem {
  const content = raw.content ?? raw.body ?? "";
  const cover = raw.cover_image ?? raw.cover ?? null;
  const readTime = raw.read_time ?? raw.readTime ?? calculateReadTime(content);
  const author = raw.author || "Himalayan Sync Team";
  const publishedAt = raw.published_at ?? raw.date ?? raw.created_at ?? new Date().toISOString();
  const isPublished = typeof raw.is_published === "boolean" ? raw.is_published : true;

  const formattedDate = new Date(publishedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return {
    id: raw.id || `blog-${raw.slug || Math.random().toString(36).slice(2, 9)}`,
    title: raw.title || "Untitled Article",
    slug: raw.slug || slugify(raw.title || "untitled-article"),
    category: raw.category || "Trekking Guide",
    excerpt: raw.excerpt || "",
    content: content,
    cover_image: cover,
    read_time: readTime,
    author: author,
    is_published: isPublished,
    published_at: publishedAt,
    created_at: raw.created_at || publishedAt,

    // Aliases
    cover: cover || "",
    body: content,
    readTime: readTime,
    date: formattedDate,
  };
}

/**
 * Generates a clean URL-friendly slug from an article title.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Calculates estimated reading time based on 200 words per minute.
 */
export function calculateReadTime(text: string): string {
  if (!text) return "3 min read";
  // Strip HTML tags for word counting
  const plainText = text.replace(/<[^>]*>?/gm, " ");
  const words = plainText.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

/**
 * Retrieves all blogs from local storage.
 * Automatically initializes with DEFAULT_INITIAL_BLOGS if empty.
 */
export function getLocalBlogs(): BlogItem[] {
  if (typeof window === "undefined") {
    return DEFAULT_INITIAL_BLOGS.map(normalizeBlogItem);
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(normalizeBlogItem);
      }
    }
  } catch (e) {
    console.warn("[blogsStorage] Error reading localStorage:", e);
  }

  // Initialize with defaults on first run
  saveLocalBlogs(DEFAULT_INITIAL_BLOGS);
  return DEFAULT_INITIAL_BLOGS.map(normalizeBlogItem);
}

/**
 * Saves blogs to localStorage and dispatches change notification event.
 */
export function saveLocalBlogs(blogs: BlogItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const normalized = blogs.map(normalizeBlogItem);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(normalized));
    notifyBlogsChanged();
  } catch (e) {
    console.warn("[blogsStorage] Error writing to localStorage:", e);
  }
}

/**
 * Upserts a single blog article in localStorage.
 */
export function upsertLocalBlog(blog: Partial<BlogItem> & { title: string }): BlogItem[] {
  const current = getLocalBlogs();
  const normalized = normalizeBlogItem(blog);

  const index = current.findIndex(
    (b) => (blog.id && b.id === blog.id) || (blog.slug && b.slug === blog.slug)
  );

  let updated: BlogItem[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...updated[index], ...normalized };
  } else {
    updated = [normalized, ...current];
  }

  saveLocalBlogs(updated);
  return updated;
}

/**
 * Deletes a blog article by ID or slug from localStorage.
 */
export function deleteLocalBlog(idOrSlug: string): BlogItem[] {
  const current = getLocalBlogs();
  const updated = current.filter((b) => b.id !== idOrSlug && b.slug !== idOrSlug);
  saveLocalBlogs(updated);
  return updated;
}

/**
 * Toggles a blog article's published status in localStorage.
 */
export function toggleLocalBlogPublished(idOrSlug: string): BlogItem[] {
  const current = getLocalBlogs();
  const updated = current.map((b) => {
    if (b.id === idOrSlug || b.slug === idOrSlug) {
      return { ...b, is_published: !b.is_published };
    }
    return b;
  });
  saveLocalBlogs(updated);
  return updated;
}

/**
 * Dispatches a window event so all hooks/components update immediately.
 */
export function notifyBlogsChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  }
}

/**
 * Subscribes to blog changes across tabs or components.
 */
export function subscribeToBlogsChange(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleCustom = () => callback();
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === LEGACY_STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener(CHANGE_EVENT, handleCustom);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(CHANGE_EVENT, handleCustom);
    window.removeEventListener("storage", handleStorage);
  };
}
