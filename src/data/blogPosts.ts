// Local fallback dictionary for blog posts. Used by both the home grid and the
// dynamic /blog/:slug detail page when Supabase is unreachable.

export interface BlogPost {
  slug: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  cover: string;
  excerpt: string;
  body: string; // HTML
}

export const blogPosts: BlogPost[] = [
  {
    slug: "best-time-to-trek-everest-base-camp",
    title: "Best Time to Trek Everest Base Camp",
    category: "Trekking Guide",
    date: "May 12, 2026",
    readTime: "6 min read",
    cover:
      "https://images.unsplash.com/photo-1486911278844-a81c5267e227?auto=format&fit=crop&w=1920&q=80",
    excerpt:
      "A month-by-month guide to weather windows, crowd levels and Lukla flight reliability.",
    body: `
      <p>The Everest Base Camp trek is one of the most rewarding journeys in the Himalaya, but timing your trip well changes everything — from how clearly you see Ama Dablam at sunrise to whether your Lukla flight actually departs.</p>
      <h2>Spring (March – May)</h2>
      <p>Warm days, rhododendron blooms below 3,500 m, and the most stable Lukla flight schedule of the year. Trails are busy from early April onward.</p>
      <h2>Autumn (late September – November)</h2>
      <p>The classic window: crystal-clear post-monsoon skies, comfortable daytime temperatures, and the highest summit-attempt traffic at base camp itself.</p>
      <h2>Winter (December – February)</h2>
      <p>Empty trails, deep cold above 4,000 m, and frequent flight delays. Recommended only for experienced trekkers with cold-weather kit.</p>
      <h2>Monsoon (June – early September)</h2>
      <p>Rain below 3,000 m, leech country in the lower forests, but green valleys and almost no other trekkers. Lukla flights are highly unreliable.</p>
    `,
  },
  {
    slug: "complete-packing-list-for-the-annapurna-circuit",
    title: "Complete Packing List for the Annapurna Circuit",
    category: "Preparation",
    date: "Apr 28, 2026",
    readTime: "8 min read",
    cover:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=80",
    excerpt: "What to bring, what to rent in Kathmandu and what to leave at home.",
    body: `
      <p>The Annapurna Circuit crosses everything from sub-tropical rice terraces to the 5,416 m Thorong La pass. Your pack has to work across a 20°C swing in a single day.</p>
      <h2>Layering system</h2>
      <p>Merino base, fleece mid, down jacket, hardshell. Skip cotton entirely.</p>
      <h2>What to rent in Thamel</h2>
      <p>Down jackets and -20°C sleeping bags are cheap and high quality to rent — no need to fly them in.</p>
      <h2>Footwear</h2>
      <p>Broken-in waterproof boots plus camp shoes for the teahouse evenings.</p>
    `,
  },
  {
    slug: "altitude-sickness-prevention-and-on-trail-response",
    title: "Altitude Sickness: Prevention & On-Trail Response",
    category: "Safety",
    date: "Apr 09, 2026",
    readTime: "5 min read",
    cover:
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=80",
    excerpt: "Acclimatisation schedules, warning signs and when to descend immediately.",
    body: `
      <p>Altitude illness is the single biggest medical risk on a Himalayan trek. The good news: it is almost entirely manageable with pacing and awareness.</p>
      <h2>The golden rule</h2>
      <p>Above 3,000 m, sleep no more than 500 m higher than the night before, and take a rest day every 1,000 m of net gain.</p>
      <h2>AMS warning signs</h2>
      <p>Headache that does not respond to ibuprofen, nausea, loss of appetite, dizziness. If symptoms worsen, descend — do not push higher.</p>
      <h2>HACE and HAPE</h2>
      <p>Loss of coordination or a wet cough is a medical emergency. Descend immediately, regardless of time of day.</p>
    `,
  },
];

export const getBlogBySlug = (slug: string): BlogPost | undefined =>
  blogPosts.find((p) => p.slug === slug);
