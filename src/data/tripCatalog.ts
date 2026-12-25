import bhMonastery from "@/assets/trek-monastery.jpg";
import bhBhaktapur from "@/assets/trek-bhaktapur.jpg";
import bhLumbini from "@/assets/trek-lumbini.jpg";
import bhMustang from "@/assets/trek-mustang.jpg";
import bhManaslu from "@/assets/trek-manaslu.jpg";
import bhKanchenjunga from "@/assets/trek-kanchenjunga.jpg";
import bhMakalu from "@/assets/trek-makalu.jpg";
import bhDolpo from "@/assets/trek-dolpo.jpg";
import bhNarphu from "@/assets/trek-narphu.jpg";
import bhRolwaling from "@/assets/trek-rolwaling.jpg";
import bhPoonhill from "@/assets/trek-poonhill.jpg";

// Catalog of every navbar destination. Each entry is its own page (no 404s).

export type TripCategory = "trek" | "region" | "bhutan" | "tibet" | "india" | "day-trip";
export type BhutanSubCategory = "culture" | "trekking" | "festival";

export interface Trip {
  slug: string;
  title: string;
  category: TripCategory;
  region?: string;
  days?: number;
  maxAltitude?: string;
  difficulty?: "Easy" | "Moderate" | "Hard" | "Challenging";
  /** Optional display label shown instead of `difficulty` (e.g. "Moderate to Strenuous"). */
  difficultyLabel?: string;
  /** Optional explicit start / end locations (e.g. "Kathmandu / Kathmandu"). */
  startEnd?: string;
  priceFromUSD?: number;
  heroImage?: string;
  summary: string;
  highlights: string[];
  itinerary: { day: number; title: string; detail: string }[];
  bestSeason?: string;
  /** Optional Bhutan-only sub-category used to filter /bhutan/:category pages. */
  subCategory?: BhutanSubCategory;
}

// Helper to make a default itinerary of N days
const makeItinerary = (days: number, title: string): Trip["itinerary"] =>
  Array.from({ length: days }, (_, i) => {
    const d = i + 1;
    if (d === 1) return { day: d, title: "Arrival & briefing", detail: `Arrive in Kathmandu. Hotel transfer, welcome dinner and ${title} briefing.` };
    if (d === days) return { day: d, title: "Departure", detail: "Final breakfast, transfer to airport. Adventure complete." };
    if (d === 2) return { day: d, title: "Trip preparation", detail: "Permits, gear check and short city orientation walk." };
    return { day: d, title: `Day ${d} on the trail`, detail: `Trek day with stunning vistas and cultural immersion as part of the ${title}.` };
  });

const t = (
  slug: string,
  title: string,
  category: TripCategory,
  days: number,
  difficulty: Trip["difficulty"],
  priceFromUSD: number,
  region: string,
  summary: string,
  highlights: string[],
  maxAltitude?: string,
): Trip => ({
  slug, title, category, days, difficulty, priceFromUSD, region, summary, highlights, maxAltitude,
  bestSeason: "Mar–May & Sep–Nov",
  itinerary: makeItinerary(days, title),
});

const U = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;

// High-resolution Himalayan / Bhutanese imagery pools, one per sub-category.
// Local bundled assets are used first (always resolve), with verified
// Unsplash Himalayan placeholders mixed in for variety.
const UNSPLASH_BHUTAN_POOL: Record<BhutanSubCategory, string[]> = {
  culture: [
    bhMonastery,
    bhBhaktapur,
    bhLumbini,
    bhMustang,
    U("1571401835393-8c5f35328320"),
  ],
  trekking: [
    bhManaslu,
    bhKanchenjunga,
    bhMakalu,
    bhDolpo,
    bhNarphu,
    bhRolwaling,
    U("1544735716-392fe2489ffa"),
  ],
  festival: [
    bhMonastery,
    bhBhaktapur,
    bhLumbini,
    bhPoonhill,
    U("1528181304800-259b08848526"),
  ],
};

const pickBhutanImage = (sub: BhutanSubCategory, seed: string): string => {
  const pool = UNSPLASH_BHUTAN_POOL?.[sub] ?? UNSPLASH_BHUTAN_POOL.culture;
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return pool?.[h % pool.length] ?? bhMonastery;
};

export const BHUTAN_CATEGORY_HERO: Record<BhutanSubCategory, string> = {
  culture: bhBhaktapur,
  trekking: bhKanchenjunga,
  festival: bhMonastery,
};

const UNSPLASH_BHUTAN: Record<BhutanSubCategory, string> = {
  culture: UNSPLASH_BHUTAN_POOL.culture[0],
  trekking: UNSPLASH_BHUTAN_POOL.trekking[0],
  festival: UNSPLASH_BHUTAN_POOL.festival[0],
};

export const trips: Trip[] = [
  // ── Trekking in Nepal ──
  t("everest-view-heli-trek", "Everest View Heli Trek", "trek", 8, "Easy", 1890, "Khumbu",
    "Combine scenic flights and a luxury helicopter return from Everest region with light trekking days.",
    ["Helicopter return from Kala Patthar viewpoint", "Tengboche monastery visit", "Sunrise over Everest, Lhotse and Ama Dablam"], "5,545 m"),
  t("everest-panorama-trek", "Everest Panorama Trek", "trek", 9, "Moderate", 1290, "Khumbu",
    "A shorter route into the Khumbu offering close-up Everest panoramas without high-altitude camps.",
    ["Namche Bazaar acclimatisation", "Everest View Hotel sunrise", "Sherpa culture in Khumjung"], "3,880 m"),
  t("everest-base-camp-trek", "Everest Base Camp Trek", "trek", 14, "Hard", 1450, "Khumbu",
    "The classic trek to the foot of the world's highest mountain through Sherpa villages and glacial valleys.",
    ["Stand at EBC (5,364 m)", "Sunrise from Kala Patthar", "Cross legendary suspension bridges"], "5,545 m"),
  {
    ...t("everest-base-camp-trek-13-days", "Everest Base Camp Trek", "trek", 13, "Hard", 1290, "Nepal Himalaya",
      "Everest Base Camp — a curated Himalayan Sync adventure. Detailed itinerary and pricing will be confirmed by our team based on your travel dates and group size.",
      [
        "Small-group, locally-guided experience",
        "Permits, transfers and accommodation handled end-to-end",
        "24/7 in-country support from our Kathmandu office",
      ], "5,545 m / 18,192 ft (Kala Patthar)"),
    difficultyLabel: "Moderate to Strenuous",
    startEnd: "Kathmandu / Kathmandu",
  },
  t("gokyo-lake-trek", "Gokyo Lake Trek", "trek", 13, "Hard", 1390, "Khumbu",
    "Turquoise alpine lakes and the panoramic Gokyo Ri summit far from the EBC crowds.",
    ["Six sacred Gokyo Lakes", "Climb Gokyo Ri (5,357 m)", "Ngozumpa — Nepal's largest glacier"], "5,357 m"),
  t("gokyo-renjo-la-pass-trek", "Gokyo & Renjo La Pass Trek", "trek", 14, "Challenging", 1690, "Khumbu",
    "A wilder Khumbu circuit crossing the high Renjo La pass with epic Everest skyline views.",
    ["Cross Renjo La (5,360 m)", "Quiet Thame valley", "Multiple alpine pass days"], "5,360 m"),
  t("langtang-valley-trek", "Langtang Valley Trek", "trek", 10, "Moderate", 790, "Langtang",
    "The 'valley of glaciers' a short drive from Kathmandu — culturally rich and remarkably uncrowded.",
    ["Kyanjin Gompa monastery", "Optional Tserko Ri climb", "Tamang heritage villages"], "4,984 m"),

  // ── Climbing & Expedition ──
  t("island-peak-climbing", "Island Peak Climbing", "trek", 17, "Challenging", 2390, "Khumbu",
    "Nepal's most popular trekking peak — a true Himalayan summit experience without expedition technicality.",
    ["Summit Imja Tse (6,189 m)", "Combined with EBC trek", "Glacier mountaineering training"], "6,189 m"),
  t("mera-peak-climbing", "Mera Peak Climbing", "trek", 18, "Challenging", 2590, "Khumbu",
    "Nepal's highest trekking peak — a non-technical climb with five 8,000 m peaks visible from the summit.",
    ["Summit Mera (6,476 m)", "Remote Hinku valley approach", "View of Everest, Cho Oyu, Makalu"], "6,476 m"),
  t("lobuche-east-climbing", "Lobuche East Climbing", "trek", 16, "Challenging", 2490, "Khumbu",
    "A more technical trekking peak above the Khumbu glacier with stunning Everest amphitheatre views.",
    ["Summit Lobuche East (6,119 m)", "Mixed ice and rock route", "Combine with Kala Patthar"], "6,119 m"),

  // ── Luxury Treks ──
  t("luxury-everest-base-camp", "Luxury Everest Base Camp", "trek", 12, "Moderate", 3690, "Khumbu",
    "The EBC experience upgraded — boutique mountain lodges, oxygen, gourmet meals and helicopter return.",
    ["Premium Yeti Mountain Home lodges", "Helicopter return to Lukla", "Personal oxygen support"], "5,545 m"),
  t("luxury-annapurna-view", "Luxury Annapurna View", "trek", 9, "Easy", 1990, "Annapurna",
    "A short, indulgent trek through Annapurna foothills staying in design-led mountain lodges.",
    ["Ker & Downey lodge collection", "Private guide & porters", "Spa & wellness on return"], "3,210 m"),

  // ── Day Trips ──
  t("kathmandu-valley-day-tour", "Kathmandu Valley Day Tour", "day-trip", 1, "Easy", 65, "Kathmandu",
    "A full-day UNESCO heritage tour covering the valley's three royal cities and sacred sites.",
    ["Pashupatinath & Boudhanath", "Patan Durbar Square", "Swayambhunath Monkey Temple"]),
  t("nagarkot-hiking", "Nagarkot Hiking", "day-trip", 1, "Easy", 85, "Kathmandu",
    "Drive to Nagarkot, hike along the ridge for sunrise/sunset Himalayan panoramas.",
    ["Sunrise over Langtang range", "Light 3-hour ridge hike", "Changu Narayan temple stop"]),

  // ── Region extras (used by 'By Region' menu) ──
  t("annapurna-circuit-trek", "Annapurna Circuit Trek", "trek", 16, "Hard", 1190, "Annapurna",
    "The original Himalayan circuit — high passes, hot springs and dramatic ecological transitions.",
    ["Cross Thorong La (5,416 m)", "Sacred Muktinath temple", "Hot springs at Tatopani"], "5,416 m"),
  t("annapurna-base-camp-trek", "Annapurna Base Camp Trek", "trek", 13, "Moderate", 990, "Annapurna",
    "Walk into a natural Himalayan amphitheatre ringed by 7,000–8,000 m peaks.",
    ["Annapurna Sanctuary (4,130 m)", "Sunrise from Poon Hill optional add-on", "Rhododendron forests in spring"], "4,130 m"),
  t("ghorepani-poon-hill-trek", "Ghorepani Poon Hill Trek", "trek", 9, "Easy", 790, "Annapurna",
    "Nepal's best short trek — Poon Hill sunrise, Gurung villages and spring rhododendrons.",
    ["Sunrise from Poon Hill (3,210 m)", "Ghandruk Gurung village", "Perfect first-Himalaya trek"], "3,210 m"),
  t("tamang-heritage-trail", "Tamang Heritage Trail", "trek", 11, "Moderate", 990, "Langtang",
    "An off-the-beaten-path cultural trek through Tibetan-influenced Tamang villages.",
    ["Tatopani hot springs", "Nagthali Danda viewpoint", "Authentic homestay nights"], "3,165 m"),
  t("manaslu-circuit-trek", "Manaslu Circuit Trek", "trek", 15, "Hard", 1250, "Manaslu",
    "A restricted-area circuit around the world's 8th highest mountain — wilder than the Annapurna route.",
    ["Cross Larkya La (5,160 m)", "Tibetan border villages", "Genuine off-grid Himalayan trail"], "5,160 m"),
  t("tsum-valley-trek", "Tsum Valley Trek", "trek", 16, "Hard", 1790, "Manaslu",
    "Hidden Buddhist valley near the Tibetan border — ancient monasteries and untouched culture.",
    ["Mu Gompa monastery", "Sacred Tsum valley", "Combine with Manaslu Circuit"], "3,700 m"),

  // ── Bhutan ──
  t("bhutan-vistas-tour", "Bhutan Vistas Tour", "bhutan", 5, "Easy", 1690, "Paro–Thimphu",
    "A short introduction to Bhutan — Paro, Thimphu and the iconic Tiger's Nest monastery hike.",
    ["Tiger's Nest (Paro Taktsang)", "Thimphu Tashichho Dzong", "Traditional Bhutanese hospitality"]),
  t("bhutan-cultural-tour", "Bhutan Cultural Tour", "bhutan", 10, "Easy", 3290, "Western & Central Bhutan",
    "A deep dive into Bhutan's dzongs, monasteries and Himalayan valleys all the way to Bumthang.",
    ["Punakha Dzong", "Bumthang cultural valley", "Dochula Pass with 108 chortens"]),
  t("druk-path-trek", "Druk Path Trek", "bhutan", 11, "Moderate", 3590, "Paro–Thimphu",
    "Bhutan's classic short trek crossing high ridges between Paro and Thimphu with alpine lakes.",
    ["Jimilang Tsho lake", "Phajoding monastery", "Easy 5-day trek section"], "4,200 m"),

  // ── Tibet ──
  t("lhasa-tour-from-kathmandu", "Lhasa Tour from Kathmandu", "tibet", 10, "Easy", 2190, "Lhasa",
    "Fly into the roof of the world for a cultural immersion in Tibet's holy capital.",
    ["Potala Palace", "Jokhang Temple & Barkhor", "Sera & Drepung monasteries"]),
  t("lhasa-overland-tour", "Lhasa Overland Tour", "tibet", 13, "Moderate", 2790, "Tibet plateau",
    "Drive the legendary Friendship Highway across the Tibetan plateau into Lhasa.",
    ["Friendship Highway crossing", "Yamdrok holy lake", "Shigatse & Tashilhunpo monastery"]),
  t("tibet-everest-base-camp-tour", "Tibet Everest Base Camp Tour", "tibet", 14, "Moderate", 3190, "Tibet / Rongbuk",
    "Stand at the north face of Everest from the Tibetan side — drivable base camp at Rongbuk.",
    ["Rongbuk Monastery (highest in the world)", "North face Everest views", "Yamdrok & Karola glacier"], "5,200 m"),

  t("lhasa-overland-tour-from-kathmandu-13-days", "Lhasa Overland Tour from Kathmandu", "tibet", 13, "Moderate", 2790, "Tibet plateau",
    "Drive the legendary Friendship Highway from Kathmandu across the Tibetan plateau into Lhasa.",
    ["Friendship Highway crossing", "Yamdrok holy lake", "Shigatse & Tashilhunpo monastery"]),
  t("kathmandu-to-lhasa-overland-tour-with-ebc-15-days", "Kathmandu to Lhasa Overland Tour with EBC", "tibet", 15, "Moderate", 3290, "Tibet / Everest",
    "Overland journey from Kathmandu to Lhasa with a detour to the north face of Everest Base Camp.",
    ["Rongbuk Monastery & north-face EBC", "Yamdrok & Karola glacier", "Shigatse & Tashilhunpo"], "5,200 m"),
  t("tibet-tour-with-everest-base-camp-via-lhasa-15-days", "Tibet Tour with Everest Base Camp via Lhasa", "tibet", 15, "Moderate", 3390, "Tibet / Everest",
    "Cultural tour of Lhasa followed by a drive to the Tibetan side of Everest Base Camp.",
    ["Potala Palace & Lhasa cultural immersion", "Rongbuk Monastery sunrise", "Scenic plateau drive"], "5,200 m"),
  t("kailash-mansarovar-yatra-16-days", "Kailash Mansarovar Yatra", "tibet", 16, "Hard", 4190, "Western Tibet",
    "Sacred Hindu and Buddhist pilgrimage to Mount Kailash and Lake Mansarovar.",
    ["Kailash kora (parikrama)", "Holy dip in Mansarovar", "Tibetan plateau landscapes"], "5,630 m"),
  t("tibet-advance-everest-base-camp-21-days", "Tibet Advance Everest Base Camp", "tibet", 21, "Challenging", 4590, "Tibet / Rongbuk",
    "An extended trekking approach to Everest Advanced Base Camp on the Tibetan north side.",
    ["Trek to Everest ABC (6,400 m)", "Multiple acclimatisation days", "Close-up north-face views"], "6,400 m"),
  t("everest-base-camp-biking-tour-21-days", "Everest Base Camp Biking Tour", "tibet", 21, "Challenging", 3890, "Tibet / Everest",
    "High-altitude mountain-bike expedition from Lhasa to Everest Base Camp on the Tibetan plateau.",
    ["Friendship Highway cycling", "Rongbuk Monastery & EBC by bike", "High-altitude plateau riding"], "5,200 m"),

  // ── Extended Nepal Trekking & Peak Climbing ──
  t("annapurna-base-camp-heli-return", "Annapurna Base Camp Trek with Helicopter Return", "trek", 9, "Moderate", 1990, "Annapurna",
    "Trek into the Annapurna Sanctuary and return by private helicopter — the classic ABC with a luxury exit.",
    ["Annapurna Sanctuary (4,130 m)", "Private helicopter return to Pokhara", "Save 4 trekking days on the descent"], "4,130 m"),
  t("manaslu-circuit-with-tsum-valley", "Manaslu Circuit and Tsum Valley Expedition", "trek", 22, "Challenging", 2490, "Manaslu",
    "The full restricted-area Manaslu circuit combined with the hidden Buddhist valley of Tsum — Nepal's wildest cultural trek.",
    ["Cross Larkya La pass (5,160 m)", "Mu Gompa & sacred Tsum valley", "True off-grid restricted-area trekking"], "5,160 m"),
  t("ama-dablam-expedition", "Ama Dablam Expedition", "trek", 28, "Challenging", 7990, "Khumbu",
    "A technical alpine-style expedition on one of the most beautiful peaks on Earth — the Matterhorn of the Himalaya.",
    ["Summit Ama Dablam (6,812 m)", "Mixed ice, rock and snow climbing", "Full expedition Sherpa and oxygen support"], "6,812 m"),

  // ── India Holiday Additions ──
  t("markha-valley-trek", "Ladakh Markha Valley Trek", "india", 9, "Challenging", 1490, "Ladakh, India",
    "A high-desert trek across the Markha valley with monastery visits, river crossings and a 5,260 m pass.",
    ["Cross Kongmaru La (5,260 m)", "Hemis & Markha monasteries", "Homestays in remote Ladakhi villages"], "5,260 m"),
  t("valley-of-flowers-india", "Valley of Flowers & Hemkund Sahib Trek", "india", 7, "Moderate", 890, "Uttarakhand, India",
    "A monsoon-season trek through the UNESCO-listed Valley of Flowers and the sacred alpine lake of Hemkund Sahib.",
    ["Valley of Flowers National Park", "Hemkund Sahib (4,389 m)", "300+ wildflower species in bloom"], "4,389 m"),
  t("kuari-pass-trek", "Kuari Pass Scenic Trek", "india", 6, "Easy", 690, "Uttarakhand, India",
    "Lord Curzon's classic Himalayan trail with front-row views of Nanda Devi and the Garhwal giants.",
    ["Kuari Pass (3,650 m) summit", "Nanda Devi panorama", "Oak and rhododendron forest trails"], "3,650 m"),

  // ── India Packages ──
  t("markha-valley-trek-9-days", "Markha Valley Trek – 9 Days", "india", 9, "Challenging", 1490, "Ladakh, India",
    "Traverse high-altitude passes, ancient Buddhist monasteries, and wild canyons in Ladakh.",
    ["Kongmaru La pass (5,260m)", "Hemis National Park & snow leopard habitat", "Traditional Ladakhi homestays"], "5,260 m"),
  t("roopkund-trek-8-days", "Roopkund Trek – 8 Days", "india", 8, "Hard", 1290, "Garhwal, Uttarakhand",
    "Legendary high-altitude glacial lake trek with dramatic views of Trishul and Nanda Ghunti.",
    ["Roopkund Mystery Lake (4,800m)", "Ali & Bedni Bugyal alpine meadows", "Views of Mt. Trishul"], "4,800 m"),
  t("sandakphu-trek-7-days", "Sandakphu Trek – 7 Days", "india", 7, "Moderate", 990, "West Bengal & Sikkim",
    "The famous ridge trek offering panoramas of four of the world's five highest mountains including Everest and Kanchenjunga.",
    ["Sleeping Buddha ridge vista", "Kanchenjunga sunrise", "Singalila National Park wildlife"], "3,636 m"),
  t("sikkim-goecha-la-trek-11-days", "Sikkim Goecha La Trek – 11 Days", "india", 11, "Challenging", 1690, "West Sikkim, India",
    "Close-up vantage point of Kanchenjunga's massive southeast face through pristine rhododendron forests.",
    ["Goecha La viewpoint (4,940m)", "Samiti sacred glacial lake", "Dzongri summit sunrise"], "4,940 m"),
  t("kashmir-great-lakes-trek-8-days", "Kashmir Great Lakes Trek – 8 Days", "india", 8, "Moderate", 1190, "Kashmir, India",
    "Postcard-perfect alpine trek navigating seven turquoise high-altitude lakes and lush Himalayan meadows.",
    ["Vishansar & Kishansar alpine lakes", "Gadsar Pass (4,200m)", "Endless Kashmir flower meadows"], "4,200 m"),
  t("pin-parvati-pass-trek-12-days", "Pin Parvati Pass Trek – 12 Days", "india", 12, "Challenging", 1890, "Himachal Pradesh, India",
    "Cross from the lush Parvati Valley into the arid Tibetan-like high desert of Spiti across a dramatic glaciated pass.",
    ["Pin Parvati Pass (5,319m)", "Khir Ganga hot springs", "Dramatic valley contrast Parvati to Spiti"], "5,319 m"),

  // ── India Climbing and Expedition ──
  t("stok-kangri-climb-12-days", "Stok Kangri Climb – 12 Days", "india", 12, "Challenging", 2190, "Ladakh, India",
    "Classic 6,000m peak climbing in Ladakh providing expansive Karakoram and Zanskar views (subject to local permit rules).",
    ["6,153m non-technical summit", "Acclimatization in Leh", "Stok village base camp"], "6,153 m"),
  t("friendship-peak-climbing-8-days", "Friendship Peak Climbing – 8 Days", "india", 8, "Hard", 1390, "Himachal Pradesh, India",
    "Popular beginner expedition peak in the Pir Panjal range overlooking the Kullu valley.",
    ["5,289m summit push", "Solang Valley approach", "Snow craft & crampon training"], "5,289 m"),
  t("mount-nun-expedition-20-days", "Mount Nun Expedition (7,135m) – 20 Days", "india", 20, "Challenging", 4890, "Zanskar, India",
    "Prestigious 7,000m Himalayan technical climb in the Suru valley of Zanskar.",
    ["Summit of Mt. Nun (7,135m)", "Fixed line high-altitude glacier climbing", "Full expedition logistical support"], "7,135 m"),
  t("kang-yatse-2-peak-climbing-11-days", "Kang Yatse II Peak Climbing – 11 Days", "india", 11, "Challenging", 1990, "Markha Valley, Ladakh",
    "Iconic pyramidal peak dominating Markha Valley offering straightforward high-altitude climbing.",
    ["Kang Yatse II summit (6,250m)", "Approach via Markha Valley", "Panoramic Tibetan plateau vistas"], "6,250 m"),
  t("mount-satopanth-expedition-22-days", "Mount Satopanth Expedition (7,075m) – 22 Days", "india", 22, "Challenging", 4990, "Garhwal, India",
    "Classic Garhwal peak expedition known as the premier preparation climb for 8,000-meter peaks.",
    ["Summit of Satopanth (7,075m)", "Gangotri glacier approach", "Technical snow ridge navigation"], "7,075 m"),

  // ── India Cultural & Luxury Tours ──
  t("golden-triangle-tour-6-days", "Golden Triangle Tour (Delhi, Agra, Jaipur) – 6 Days", "india", 6, "Easy", 890, "North India",
    "The definitive heritage journey through Delhi's monuments, Agra's Taj Mahal, and Jaipur's royal palaces.",
    ["Sunrise Taj Mahal visit", "Amber Fort & City Palace Jaipur", "Private AC chauffeur & expert guides"]),
  t("royal-rajasthan-cultural-heritage-tour-10-days", "Royal Rajasthan Cultural Heritage Tour – 10 Days", "india", 10, "Easy", 1690, "Rajasthan, India",
    "A majestic royal journey through Jaipur, Jodhpur, Udaipur, and the Thar Desert forts.",
    ["Mehrangarh Fort Jodhpur", "Lake Pichola boat ride in Udaipur", "Heritage palace stays"]),
  t("varanasi-spiritual-ganges-tour-5-days", "Varanasi Spiritual & Ganges Tour – 5 Days", "india", 5, "Easy", 690, "Varanasi, India",
    "Experience the eternal spiritual rhythm of India's oldest living city on the sacred banks of the Ganges.",
    ["Evening Ganga Aarti ceremony", "Dawn boat ride along the Ghats", "Sarnath Buddhist stupas"]),
  t("kerala-backwaters-culture-tour-7-days", "Kerala Backwaters & Culture Tour – 7 Days", "india", 7, "Easy", 1190, "Kerala, South India",
    "Tropical sanctuary tour with tea plantation hills, spice gardens, and tranquil houseboat cruises.",
    ["Private houseboat overnight in Alleppey", "Munnar tea gardens", "Kathakali dance performance"]),
  t("ladakh-cultural-monasteries-tour-6-days", "Ladakh Cultural & Monasteries Tour – 6 Days", "india", 6, "Easy", 990, "Ladakh, India",
    "Discover ancient cliffside Tibetan-Buddhist gompas, royal palaces, and Pangong Tso lake.",
    ["Thiksey & Hemis monasteries", "Pangong Tso high-altitude lake", "Khardung La pass (5,359m)"]),
  t("luxury-rajasthan-palace-tour-8-days", "Luxury Rajasthan Palace Tour – 8 Days", "india", 8, "Easy", 2890, "Rajasthan, India",
    "Ultra-luxurious heritage stay at legendary palace hotels in Jaipur, Jodhpur, and Udaipur.",
    ["Taj & Oberoi heritage palace collection", "Private royal city tours", "Dedicated luxury concierge"]),
  t("himalayan-luxury-wellness-spa-retreat-6-days", "Himalayan Luxury Wellness & Spa Retreat (Ananda) – 6 Days", "india", 6, "Easy", 3290, "Rishikesh, India",
    "World-renowned holistic wellness, yoga, Ayurvedic therapies, and meditation in the Himalayan foothills.",
    ["Ananda in the Himalayas retreat", "Ayurvedic consultation & therapies", "Ganges meditation sessions"]),
  t("luxury-houseboat-wildlife-tour-kerala-7-days", "Luxury Houseboat & Wildlife Tour (Kerala) – 7 Days", "india", 7, "Easy", 2290, "Kerala, India",
    "Five-star eco-luxury cruise through the backwaters paired with Periyar tiger sanctuary safari.",
    ["Bespoke luxury houseboat", "Periyar wildlife sanctuary", "Private organic chef"]),
  t("taj-mahal-agra-fort-day-trip-1-day", "Taj Mahal & Agra Fort Day Trip (From Delhi) – 1 Day", "india", 1, "Easy", 190, "Agra, India",
    "Private same-day express tour from Delhi to the UNESCO World Heritage Taj Mahal and Agra Fort.",
    ["Express Gatimaan train or private vehicle", "Guided Taj Mahal visit", "Buffet lunch included"]),
  t("old-new-delhi-private-city-tour-1-day", "Old and New Delhi Private City Tour – 1 Day", "india", 1, "Easy", 120, "Delhi, India",
    "Full-day private exploration of Chandni Chowk, Jama Masjid, Humayun's Tomb, and India Gate.",
    ["Rickshaw ride in Old Delhi", "UNESCO Humayun's Tomb", "Private air-conditioned vehicle"]),
  t("jaipur-instagrammable-forts-tour-1-day", "Jaipur Instagrammable Forts Tour – 1 Day", "india", 1, "Easy", 140, "Jaipur, India",
    "Curated photography tour of Amber Fort, Hawa Mahal, Jal Mahal, and Patrika Gate.",
    ["Expert photo spots", "Hawa Mahal facade", "Historic stepwell Panna Meena"]),

  // ── Multi-Country Specialty Tours ──
  t("nepal-tibet-bhutan-wonders-15-days", "Nepal, Tibet & Bhutan Wonders – 15 Days", "trek", 15, "Moderate", 3990, "Nepal, Tibet, Bhutan",
    "The ultimate Himalayan triumvirate: Kathmandu valley, Lhasa Potala Palace, and Bhutan's Tiger's Nest.",
    ["Tiger's Nest & Paro Dzong", "Potala Palace & Barkhor", "Kathmandu Durbar Square"]),
  t("sacred-himalayan-journey-nepal-india-12-days", "Sacred Himalayan Journey (Nepal & India) – 12 Days", "trek", 12, "Easy", 2490, "Nepal & India",
    "Spiritual pilgrimage linking the temples of Kathmandu and Pokhara with Varanasi and Rishikesh on the holy Ganges.",
    ["Pashupatinath & Boudhanath in Nepal", "Ganga Aarti in Varanasi", "Himalayan sunrise at Sarangkot"]),
  t("buddhist-circuit-mega-tour-nepal-india-14-days", "Buddhist Circuit Mega Tour (Nepal & India) – 14 Days", "trek", 14, "Easy", 2790, "Nepal & India",
    "Follow in the footsteps of Gautama Buddha: Lumbini (birth), Bodh Gaya (enlightenment), Sarnath (first sermon), and Kushinagar.",
    ["Lumbini Maya Devi Temple", "Mahabodhi Temple in Bodh Gaya", "Complete Buddhist pilgrimage routing"]),
  t("nepal-and-tibet-tour-15-days", "Nepal and Tibet Tour – 15 Days", "tibet", 15, "Moderate", 3290, "Nepal & Tibet",
    "Classic trans-Himalayan overland expedition linking Kathmandu with the holy city of Lhasa and Everest North Face.",
    ["Friendship Highway plateau drive", "Potala Palace & Jokhang", "Rongbuk Everest viewpoint"]),
  t("nepal-tibet-and-bhutan-tour-20-days", "Nepal, Tibet and Bhutan Tour – 20 Days", "trek", 20, "Moderate", 4890, "Nepal, Tibet, Bhutan",
    "Comprehensive 20-day journey across the three greatest Himalayan kingdoms and Buddhist heartlands.",
    ["Tiger's Nest Taktsang", "Potala Palace & Everest North Base Camp", "Kathmandu UNESCO heritage"]),
  t("ultimate-himalayan-journey-25-days", "Ultimate Himalayan Journey (Nepal, Tibet, Bhutan & India) – 25 Days", "trek", 25, "Moderate", 5990, "Grand Himalayan Circuit",
    "The crown jewel of Himalayan exploration across Nepal, Tibet, Bhutan, and northern India in one seamless luxury itinerary.",
    ["Four-country Himalayan odyssey", "Private logistics, flights & permits", "Dedicated expert Himalayan Sync guides"]),

  // ── Tibet Additions ──
  t("lhasa-overland-tour-from-kathmandu-8-days", "Lhasa Overland Tour from Kathmandu – 8 Days", "tibet", 8, "Moderate", 2190, "Tibet Plateau",
    "Express overland crossing from Nepal to Lhasa via Kerung, Gyantse, and Shigatse.",
    ["Tashilhunpo Monastery", "Yamdrok turquoise lake", "Potala Palace"]),
  t("kathmandu-to-lhasa-overland-tour-7-days", "Kathmandu to Lhasa Overland Tour – 7 Days", "tibet", 7, "Moderate", 1990, "Tibet Plateau",
    "Fast scenic route along the Friendship Highway into the Tibetan high plateau.",
    ["Himalayan crest crossing", "Potala Palace & Jokhang", "Shigatse market"]),
  t("tibet-tour-with-everest-base-camp-8-days", "Tibet Tour with Everest Base Camp – 8 Days", "tibet", 8, "Moderate", 2390, "Lhasa & Rongbuk",
    "Lhasa highlights combined with a direct overland journey to Rongbuk Monastery and North Everest Base Camp.",
    ["Everest north face sunset", "Rongbuk monastery", "Potala & Sera"]),
  t("tibet-advance-everest-base-camp-trek-15-days", "Tibet Advance Everest Base Camp Trek – 15 Days", "tibet", 15, "Challenging", 3890, "Tibet / Everest",
    "High-altitude trek approaching Everest Advanced Base Camp on the north side with close-up glacier views.",
    ["Everest ABC (6,400m)", "Pinnacle Rongbuk glacier", "Historic Mallory & Irvine route"]),
  t("ganden-to-samye-trekking-12-days", "Ganden to Samye Trekking – 12 Days", "tibet", 12, "Hard", 2590, "Central Tibet",
    "Tibet's premier pilgrimage trek crossing two high passes between Ganden and Samye monasteries.",
    ["Shug La (5,250m) & Chitu La (5,100m) passes", "Samye Monastery (Tibet's oldest)", "Nomad highland pastures"]),
  t("mount-kailash-kora-trek-14-days", "Mount Kailash Kora Trek – 14 Days", "tibet", 14, "Challenging", 3490, "Western Tibet",
    "Sacred 3-day circumambulation of Mount Kailash crossing the 5,630m Drolma La pass.",
    ["Drolma La pass (5,630m)", "Lake Mansarovar holy shores", "Gauri Kund emerald lake"]),
  t("everest-base-camp-biking-tour-20-days", "Everest Base Camp Biking Tour – 20 Days", "tibet", 20, "Challenging", 3790, "Tibet / Everest",
    "Epic mountain biking expedition across the Tibetan Plateau from Lhasa to North Everest Base Camp.",
    ["Cycling across 5,000m Himalayan passes", "Rongbuk EBC by bike", "Lhasa acclimatization rides"]),
  t("lhasa-to-kathmandu-mountain-bike-tour-15-days", "Lhasa to Kathmandu Mountain Bike Tour – 15 Days", "tibet", 15, "Challenging", 3190, "Friendship Highway",
    "The world's longest and highest downhill mountain bike journey, descending from the Tibetan plateau into Kathmandu.",
    ["Gyatso La pass descent", "World-record 4,000m descent into Nepal", "Full support vehicle & bike mechanic"]),

  // ── New & Updated Routes ──
  t("gokyo-lake-trek-13-days", "Gokyo Lake Trek – 13 Days", "trek", 13, "Hard", 1390, "Khumbu",
    "Turquoise alpine lakes and the panoramic Gokyo Ri summit far from the EBC crowds.",
    ["Six sacred Gokyo Lakes", "Climb Gokyo Ri (5,357 m)", "Ngozumpa — Nepal's largest glacier"], "5,357 m"),
  t("ghorepani-poon-hill-trek-5-days", "Ghorepani Poon Hill Trek – 5 Days", "trek", 5, "Easy", 540, "Annapurna",
    "Nepal's best short trek — Poon Hill sunrise, Gurung villages, and spring rhododendrons.",
    ["Sunrise from Poon Hill (3,210 m)", "Ghandruk Gurung village", "Perfect introductory Himalaya trek"], "3,210 m"),
  t("mardi-himal-trek-7-days", "Mardi Himal Trek – 7 Days", "trek", 7, "Moderate", 620, "Annapurna",
    "A stunning ridge trek in the Annapurna sanctuary with close-up panoramas of Machhapuchhre.",
    ["Mardi Himal High Camp (3,580 m)", "Viewpoint at 4,200 m", "Panoramic Annapurna South & Fishtail views"], "4,500 m"),
  t("manaslu-tsum-valley-trek-19-days", "Manaslu Tsum Valley Trek – 19 Days", "trek", 19, "Challenging", 1590, "Manaslu",
    "The remote restricted-area circuit around Mt. Manaslu combined with the sacred Tibetan valley of Tsum.",
    ["Larkya La Pass (5,160 m)", "Ancient Mu Gompa & Dephyudonma", "Pristine Tibetan border culture"], "5,160 m"),
  t("abc-north", "Annapurna Base Camp North Trek", "trek", 14, "Challenging", 1090, "Annapurna",
    "Follow the historic 1950 Maurice Herzog expedition route to the rugged North Base Camp of Annapurna I.",
    ["Historic North Face approach", "Remote Nilgiri & Annapurna I vistas", "Untamed wilderness camping/lodges"], "4,190 m"),
  t("annapurna-base-camp-north-trek", "Annapurna Base Camp North Trek", "trek", 14, "Challenging", 1090, "Annapurna",
    "Follow the historic 1950 Maurice Herzog expedition route to the rugged North Base Camp of Annapurna I.",
    ["Historic North Face approach", "Remote Nilgiri & Annapurna I vistas", "Untamed wilderness camping/lodges"], "4,190 m"),
  t("tashi-lapcha-pass-trek", "Tashi Lapcha Pass Trek", "trek", 18, "Challenging", 2790, "Rolwaling & Khumbu",
    "High-alpine technical expedition connecting the sacred Rolwaling valley with the Khumbu via the 5,755m Tashi Lapcha pass.",
    ["Cross Tashi Lapcha Pass (5,755 m)", "Tsho Rolpa glacial lake", "Connect Rolwaling to Namche Bazaar"], "5,755 m"),
  t("makalu-base-camp-trek-18-days", "Makalu Base Camp Trek – 18 Days", "trek", 18, "Hard", 2090, "Makalu Barun",
    "Deep wilderness trek through the biodiverse Makalu-Barun National Park to the base of the world's 5th highest mountain.",
    ["Makalu Base Camp (4,870 m)", "Barun valley waterfalls & granite cliffs", "Spectacular views of Everest and Lhotse"], "4,870 m"),
  t("kanchenjunga-base-camp-trek", "Kanchenjunga Base Camp Trek", "trek", 22, "Hard", 2290, "Taplejung, Eastern Nepal",
    "Grand expedition to the foot of the world's third highest mountain across pristine eastern alpine valleys.",
    ["Pangpema North Base Camp (5,143 m)", "Oktang South Base Camp", "Remote Limbu and Rai villages"], "5,143 m"),
  t("everest-three-passes-trek-20-days", "Everest Three Passes Trek – 20 Days", "trek", 20, "Challenging", 1850, "Khumbu",
    "The definitive Khumbu high-altitude route crossing Kongma La, Cho La, and Renjo La with EBC and Gokyo Ri.",
    ["Three 5,300m+ passes", "Everest Base Camp & Kala Patthar", "Emerald Gokyo Lakes"], "5,545 m"),

  // ── Luxury Treks ──
  t("luxury-gokyo-and-renjo-la-pass-trek", "Luxury Gokyo & Renjo La Pass Trek", "trek", 14, "Moderate", 3190, "Khumbu",
    "Experience the breathtaking Gokyo lakes and Renjo La pass with premium mountain lodge stays and bespoke guide service.",
    ["Boutique Sherpa lodges", "Gokyo Ri sunrise over Everest", "Private porter & oxygen safety support"], "5,360 m"),
  t("luxury-upper-dolpo-trek", "Luxury Upper Dolpo Trek", "trek", 22, "Challenging", 5490, "Dolpo",
    "Exclusive supported expedition through Peter Matthiessen's Snow Leopard country and sacred Shey Gompa.",
    ["Crystal Mountain & Shey Gompa", "Deep turquoise Phoksundo Lake", "Full private chef and luxury tent camp"], "5,360 m"),
  t("luxury-annapurna-circuit-with-tilicho-lake-trek", "Luxury Annapurna Circuit with Tilicho Lake Trek", "trek", 17, "Moderate", 2890, "Annapurna",
    "Annapurna Circuit and the world's highest glacial lake paired with premium comfort lodges and private vehicle transfers.",
    ["Tilicho Lake (4,919 m)", "Thorong La pass crossing", "Top-tier boutique lodge collection"], "5,416 m"),
  t("luxury-annapurna-circuit-trek", "Luxury Annapurna Circuit Trek", "trek", 15, "Moderate", 2750, "Annapurna",
    "The legendary Annapurna circuit elevated with luxury teahouses, private chef upgrades, and luxury Pokhara retreat.",
    ["Thorong La high pass", "Muktinath sacred site", "5-star Pokhara wellness hotel extension"], "5,416 m"),

  // ── Climbing & Expeditions ──
  t("chulu-west-peak-climbing-18-days", "Chulu West Peak Climbing – 18 Days", "trek", 18, "Challenging", 2890, "Annapurna",
    "Rewarding 6,419m peak climbing expedition above the Manang valley with sweeping views of the Annapurna massif.",
    ["Chulu West Summit (6,419 m)", "Manang valley acclimatization", "Fixed rope and glacier travel"], "6,419 m"),
  t("chulu-east-peak-climbing-17-days", "Chulu East Peak Climbing – 17 Days", "trek", 17, "Challenging", 2790, "Annapurna",
    "Technical 6,584m climb in the Damodar Himal combined with the upper Annapurna trail.",
    ["Chulu East Summit (6,584 m)", "High alpine ridge climbing", "Panoramic Dhaulagiri & Annapurna views"], "6,584 m"),
  t("kyajo-ri-peak-climbing-17-days", "Kyajo Ri Peak Climbing – 17 Days", "trek", 17, "Challenging", 3190, "Khumbu",
    "One of the most aesthetically stunning pyramid peaks in the Khumbu, offering a pure alpine climbing adventure.",
    ["Kyajo Ri Summit (6,186 m)", "Isolated Kyajo valley basecamp", "Steep technical ice & rock headwall"], "6,186 m"),
  t("pachermo-peak-climbing-18-days", "Pachermo Peak Climbing – 18 Days", "trek", 18, "Challenging", 2990, "Rolwaling",
    "Exhilarating peak climb rising south of Tashi Lapcha pass, bridging Rolwaling and the Khumbu.",
    ["Pachermo Peak Summit (6,273 m)", "Tashi Lapcha col approach", "Untouched glacier climbing"], "6,273 m"),

  // ── Cultural Tour and Sightseeing ──
  t("lumbini-heritage-tour-3-days", "Lumbini Heritage Tour – 3 Days", "trek", 3, "Easy", 390, "Lumbini",
    "Spiritual pilgrimage to the sacred birthplace of Lord Buddha, visiting Maya Devi Temple and international monasteries.",
    ["Maya Devi Temple & Sacred Pond", "Ashoka Pillar inscription", "Monastic peace park exploration"]),
  t("bandipur-and-tansen-cultural-tour-4-days", "Bandipur & Tansen Cultural Tour – 4 Days", "trek", 4, "Easy", 490, "Mid-Hills",
    "Step back in time through preserved 18th-century Newari architecture in Bandipur and Magar heritage in Tansen.",
    ["Bandipur bazaar & hill views", "Tansen Srinagar hill sunrise", "Traditional Dhaka textile craft weaving"]),
  t("janakpur-religious-and-cultural-tour-3-days", "Janakpur Religious & Cultural Tour – 3 Days", "trek", 3, "Easy", 380, "Terai",
    "Immerse in the epic Ramayana history at the grand Janaki Temple and discover rich Mithila folk art.",
    ["Marble Janaki Mandir palace", "Mithila art women's cooperative", "Sacred Dhanush Sagar & Ganga Sagar ponds"]),

  // ── Day Trips / Adventure Activities ──
  t("bungee-jumping-and-canyon-swing-kushma-the-last-resort-1-day", "Bungee Jumping & Canyon Swing (Kushma / The Last Resort) – 1 Day", "day-trip", 1, "Moderate", 180, "Kushma / Sindhupalchok",
    "World-class adrenaline rush jumping off the world's second highest bungee suspension bridge or Bhote Koshi canyon.",
    ["228m Kushma suspension bridge jump", "Tandem canyon swing option", "Scenic private transport & safety gear"]),
  t("zip-lining-pokhara-dhulikhel-1-day", "Zip-lining (Pokhara / Dhulikhel) – 1 Day", "day-trip", 1, "Easy", 95, "Pokhara / Dhulikhel",
    "Soar high above Himalayan valleys on one of the world's steepest and longest zip-lines with mountain backdrops.",
    ["1.8 km zip-line descent", "Views of Annapurna & Langtang ranges", "Certified international safety harness"]),
  t("pokhara-valley-mountain-biking-1-day", "Pokhara Valley Mountain Biking – 1 Day", "day-trip", 1, "Moderate", 75, "Pokhara",
    "Ride along Phewa lake shores, rural farming villages, and scenic ridge trails overlooking Machhapuchhre.",
    ["Phewa Lake single-track trail", "Pame village lunch stop", "Hardtail mountain bike & helmet included"]),

  // ── Auto-generated catalog expansion ──
  t("upper-mustang-trek","Upper Mustang Trek","trek",16,"Hard",2190,"Mustang",
    "Forbidden kingdom of Lo with Tibetan-Buddhist heritage and ochre canyon landscapes.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "3,840 m"),
  t("mardi-himal-trek","Mardi Himal Trek","trek",9,"Moderate",890,"Annapurna",
    "A quieter Annapurna ridge trek with stunning Machhapuchhre close-ups.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,500 m"),
  t("kanchenjunga-base-camp","Kanchenjunga Base Camp Trek","trek",24,"Hard",2890,"Kanchenjunga",
    "Remote eastern Nepal trek to the base of the world's third highest peak.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,143 m"),
  t("makalu-base-camp","Makalu Base Camp Trek","trek",21,"Hard",2790,"Makalu",
    "Wild trek through the Barun valley to the base of the fifth highest mountain.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,870 m"),
  t("dolpo-trek","Upper Dolpo Trek","trek",26,"Hard",3490,"Dolpo",
    "Trans-Himalayan high desert and Shey Phoksundo lake — a true Tibetan Nepal.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,360 m"),
  t("nar-phu-valley-trek","Nar Phu Valley Trek","trek",15,"Hard",1890,"Annapurna",
    "Restricted-area trek to hidden medieval Tibetan villages near Manang.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,320 m"),
  t("rolwaling-trek","Rolwaling Trek with Tashi Lapcha","trek",19,"Challenging",2690,"Rolwaling",
    "Sacred yeti valley combined with a 5,755 m technical pass into the Khumbu.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,755 m"),
  t("everest-three-passes","Everest Three Passes Trek","trek",20,"Challenging",1990,"Khumbu",
    "Cross Kongma La, Cho La and Renjo La — the ultimate Khumbu circuit.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,545 m"),
  t("everest-cho-la-pass","Everest Cho La Pass Trek","trek",17,"Hard",1690,"Khumbu",
    "EBC plus Gokyo via the Cho La (5,420 m) — classic high-pass combo.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,545 m"),
  t("pikey-peak-trek","Pikey Peak Trek","trek",10,"Moderate",890,"Khumbu",
    "Sir Edmund Hillary's favourite Everest viewpoint in the lower Solu region.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,065 m"),
  t("helambu-trek","Helambu Cultural Trek","trek",7,"Easy",590,"Langtang",
    "Short culture-rich loop in the Sherpa villages north of Kathmandu.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "3,640 m"),
  t("gosaikunda-trek","Gosaikunda Lake Trek","trek",9,"Moderate",790,"Langtang",
    "Sacred alpine lakes pilgrimage above the Langtang valley.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,380 m"),
  t("langtang-gosaikunda-helambu","Langtang Gosaikunda Helambu Trek","trek",16,"Hard",1390,"Langtang",
    "Combined three-region trek crossing the Laurebina La pass.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,610 m"),
  t("annapurna-skyline-trek","Annapurna Skyline Mohare Danda","trek",10,"Easy",890,"Annapurna",
    "Community lodge trek with Dhaulagiri and Annapurna panoramas.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "3,300 m"),
  t("khopra-danda-trek","Khopra Danda Ridge Trek","trek",11,"Moderate",990,"Annapurna",
    "Off-the-radar ridge with views of Dhaulagiri and the holy Khayer lake.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,660 m"),
  t("kanchenjunga-circuit","Kanchenjunga Circuit Trek","trek",26,"Challenging",3190,"Kanchenjunga",
    "Full North + South base camp circuit — remote and wild.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,160 m"),
  t("ganesh-himal-trek","Ganesh Himal Ruby Valley Trek","trek",14,"Moderate",1290,"Ganesh",
    "Cultural off-grid trek through Tamang and Gurung mid-hills.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "3,842 m"),
  t("rara-lake-trek","Rara Lake Trek","trek",10,"Moderate",1190,"Rara",
    "Nepal's largest alpine lake hidden in the remote far-west.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "3,210 m"),
  t("api-base-camp-trek","Api Base Camp Trek","trek",15,"Hard",1690,"Far West",
    "Pioneering trek to the base of Mt. Api in untouched far-west Nepal.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,200 m"),
  t("chitwan-jungle-safari","Chitwan Jungle Safari","trek",4,"Easy",490,"Chitwan",
    "Rhinos, tigers and elephants in Nepal's flagship national park.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("bardia-jungle-safari","Bardia Jungle Safari","trek",5,"Easy",690,"Bardia",
    "Quieter western jungle safari with high tiger-sighting potential.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("everest-helicopter-tour","Everest Helicopter Landing Tour","trek",1,"Easy",1290,"Khumbu",
    "Half-day heli tour with breakfast landing at Everest View Hotel.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,545 m"),
  t("annapurna-helicopter-tour","Annapurna Helicopter Landing Tour","trek",1,"Easy",990,"Annapurna",
    "Helicopter scenic flight with sanctuary landing.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,130 m"),
  t("langtang-helicopter-tour","Langtang Helicopter Tour","trek",1,"Easy",890,"Langtang",
    "Half-day helicopter scenic flight over Langtang valley.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,773 m"),
  t("muktinath-helicopter-tour","Muktinath Helicopter Tour","trek",1,"Easy",990,"Mustang",
    "Sacred Muktinath temple helicopter pilgrimage day-tour.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "3,800 m"),
  t("indrahar-pass-trek","Indrahar Pass Trek","trek",6,"Moderate",690,"Annapurna",
    "Short ridge trek above Pokhara with mid-hill panoramas.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "3,000 m"),
  t("ama-dablam-base-camp-trek","Ama Dablam Base Camp Trek","trek",12,"Hard",1490,"Khumbu",
    "Trek into the Khumbu and approach the Matterhorn of the Himalaya.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,600 m"),
  t("pisang-peak-climbing","Pisang Peak Climbing","trek",18,"Challenging",2390,"Annapurna",
    "6,091 m climb above the Annapurna Circuit.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "6,091 m"),
  t("chulu-east-climbing","Chulu East Peak Climbing","trek",20,"Challenging",2790,"Annapurna",
    "Technical 6,584 m peak combined with the Annapurna Circuit.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "6,584 m"),
  t("chulu-west-climbing","Chulu West Peak Climbing","trek",20,"Challenging",2790,"Annapurna",
    "Wild 6,419 m climb in the Annapurna restricted area.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "6,419 m"),
  t("tharpu-chuli-climbing","Tharpu Chuli (Tent Peak) Climbing","trek",17,"Challenging",1990,"Annapurna",
    "5,663 m peak inside the Annapurna Sanctuary.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,663 m"),
  t("yala-peak-climbing","Yala Peak Climbing","trek",10,"Challenging",1690,"Langtang",
    "Non-technical 5,732 m peak above Kyanjin Gompa.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,732 m"),
  t("naya-kanga-climbing","Naya Kanga Peak Climbing","trek",13,"Challenging",2090,"Langtang",
    "Glacier climbing on 5,844 m with Langtang Lirung views.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,844 m"),
  t("singu-chuli-climbing","Singu Chuli Climbing","trek",17,"Challenging",2690,"Annapurna",
    "Technical 6,501 m sanctuary peak.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "6,501 m"),
  t("baruntse-expedition","Baruntse Expedition","trek",32,"Challenging",9990,"Makalu",
    "7,129 m expedition between Makalu and Everest.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "7,129 m"),
  t("manaslu-expedition","Manaslu Expedition","trek",42,"Challenging",13990,"Manaslu",
    "8,163 m commercial expedition with oxygen support.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "8,163 m"),
  t("everest-expedition","Mt Everest Expedition","trek",60,"Challenging",49990,"Khumbu",
    "Full south-side commercial 8,848 m Everest expedition.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "8,848 m"),
  t("lhotse-expedition","Mt Lhotse Expedition","trek",58,"Challenging",24990,"Khumbu",
    "World's fourth highest at 8,516 m — shared with Everest until Camp III.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "8,516 m"),
  t("cho-oyu-expedition","Cho Oyu Expedition","trek",45,"Challenging",22990,"Khumbu",
    "8,188 m — often considered the easiest 8,000 m summit.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "8,188 m"),
  t("kathmandu-pokhara-chitwan-tour","Kathmandu Pokhara Chitwan Tour","trek",8,"Easy",890,"Nepal Highlights",
    "Three-city classic — heritage, lakes and jungle.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("kathmandu-heritage-walk","Kathmandu Heritage Walking Tour","trek",4,"Easy",290,"Kathmandu",
    "Guided UNESCO walking tour of the old city.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("lumbini-pilgrimage-tour","Lumbini Buddhist Pilgrimage","trek",5,"Easy",590,"Lumbini",
    "Birthplace of the Buddha and the international monastic zone.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("pokhara-getaway","Pokhara Lakeside Getaway","trek",4,"Easy",390,"Pokhara",
    "Phewa lake, Sarangkot sunrise and adventure capital basecamp.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("manakamana-bandipur-tour","Manakamana & Bandipur Cultural Tour","trek",3,"Easy",290,"Mid-Hills",
    "Cable car pilgrimage and Newari hilltop town.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("janakpur-mithila-tour","Janakpur Mithila Heritage Tour","trek",4,"Easy",490,"Terai",
    "Janaki temple and Mithila art villages in the Nepali Terai.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("everest-mountain-flight","Everest Mountain Flight","trek",1,"Easy",250,"Kathmandu",
    "Scenic morning flight along the Everest skyline.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("annapurna-mountain-bike","Annapurna Mountain Biking Tour","trek",12,"Hard",1690,"Annapurna",
    "Off-road MTB loop around the Annapurna circuit.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("upper-mustang-bike-tour","Upper Mustang Mountain Bike Tour","trek",14,"Hard",2290,"Mustang",
    "High-altitude desert MTB in the restricted Mustang region.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("kathmandu-valley-bike","Kathmandu Valley Bike Tour","trek",3,"Moderate",290,"Kathmandu",
    "Single-track and heritage village biking around the valley rim.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("lower-mustang-bike","Lower Mustang Bike Tour","trek",8,"Moderate",990,"Mustang",
    "Jomsom to Muktinath downhill MTB classic.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("kathmandu-pokhara-bike","Kathmandu to Pokhara Bike Tour","trek",7,"Hard",890,"Mid-Hills",
    "Cross-country highway and mid-hill MTB ride.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("everest-mountain-bike","Everest Region Mountain Biking","trek",12,"Hard",1990,"Khumbu",
    "Solu lower-Khumbu MTB tour with Everest views.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("jomolhari-trek","Jomolhari Trek","bhutan",14,"Hard",4290,"Western Bhutan",
    "Classic Bhutanese high trek to the base of Mt. Jomolhari (7,326 m).",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,930 m"),
  t("snowman-trek","Bhutan Snowman Trek","bhutan",27,"Challenging",8990,"Northern Bhutan",
    "One of the world's hardest treks — across the high Bhutanese Himalaya.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,320 m"),
  t("bumdra-trek","Bumdra Monastery Trek","bhutan",6,"Easy",1890,"Paro",
    "Short overnight trek to a clifftop monastery above Tiger's Nest.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "3,800 m"),
  t("dagala-thousand-lakes","Dagala Thousand Lakes Trek","bhutan",10,"Moderate",2990,"Western Bhutan",
    "Lake-dotted ridge trek with views of Bhutan's highest peaks.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,720 m"),
  t("bhutan-photography-tour","Bhutan Photography Tour","bhutan",12,"Easy",4290,"Western Bhutan",
    "Festival, monastery and landscape photography across western Bhutan.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("bhutan-festival-tour","Bhutan Tshechu Festival Tour","bhutan",8,"Easy",2690,"Paro–Thimphu",
    "Sacred mask dance festival cultural tour.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("east-bhutan-tour","Eastern Bhutan Cultural Tour","bhutan",14,"Easy",4990,"Eastern Bhutan",
    "Off-the-beaten-path eastern dzongs and Trashigang valley.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("bhutan-meditation-retreat","Bhutan Meditation Retreat","bhutan",9,"Easy",3490,"Paro",
    "Monastery-based meditation retreat with Buddhist teachings.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("bhutan-mountain-bike","Bhutan Mountain Biking Tour","bhutan",9,"Hard",2990,"Western Bhutan",
    "High-altitude MTB tour across Bhutanese passes.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("punakha-valley-tour","Punakha Valley Tour","bhutan",4,"Easy",1390,"Punakha",
    "Suspension bridge, dzong and fertility temple short tour.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("haa-valley-tour","Haa Valley Cultural Tour","bhutan",5,"Easy",1690,"Haa",
    "Recently opened Bhutanese valley off the tourist trail.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("bumthang-cultural-tour","Bumthang Cultural Tour","bhutan",7,"Easy",2390,"Central Bhutan",
    "Spiritual heartland of Bhutan with ancient temples.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("phobjikha-glacial-valley","Phobjikha Glacial Valley Tour","bhutan",6,"Easy",1990,"Western Bhutan",
    "Black-necked crane sanctuary and U-shaped glacial valley.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("bhutan-wellness-tour","Bhutan Wellness & Spa Tour","bhutan",8,"Easy",3990,"Paro–Thimphu",
    "Hot stone baths, meditation and Bhutanese wellness rituals.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("druk-path-extended","Druk Path Extended Trek","bhutan",13,"Moderate",3990,"Western Bhutan",
    "Extended high-ridge trek between Paro and Thimphu.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,200 m"),
  t("merak-sakteng-trek","Merak Sakteng Trek","bhutan",16,"Hard",4490,"Eastern Bhutan",
    "Brokpa nomad villages in the far east of Bhutan.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,200 m"),
  t("laya-gasa-trek","Laya Gasa Trek","bhutan",18,"Hard",5290,"Northern Bhutan",
    "Remote semi-nomadic Laya village trek with hot springs finish.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,005 m"),
  t("mount-kailash-tour","Mount Kailash Pilgrimage","tibet",16,"Hard",3990,"Western Tibet",
    "Sacred kora circumambulation of Mt Kailash (6,638 m).",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,630 m"),
  t("tibet-nepal-overland","Tibet to Nepal Overland Tour","tibet",10,"Moderate",2290,"Tibet plateau",
    "Lhasa to Kathmandu overland via Friendship Highway.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,220 m"),
  t("tibet-shigatse-tour","Lhasa Shigatse Gyantse Tour","tibet",8,"Easy",1990,"Central Tibet",
    "Three monastic cities of central Tibet.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),
  t("kailash-mansarovar-yatra","Kailash Mansarovar Yatra","tibet",18,"Hard",4290,"Western Tibet",
    "Sacred Hindu/Buddhist pilgrimage around Kailash and Mansarovar lake.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,630 m"),
  t("everest-advanced-base-camp","Everest Advanced Base Camp Trek (Tibet)","tibet",18,"Challenging",3990,"Tibet / Rongbuk",
    "Trek to Everest ABC on the Tibetan north side (6,400 m).",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "6,400 m"),
  t("ladakh-cultural-tour","Ladakh Cultural Tour","india",10,"Easy",1390,"Ladakh, India",
    "Leh palace, monasteries, Pangong lake and Nubra valley.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,360 m"),
  t("sikkim-goecha-la-trek","Sikkim Goecha La Trek","india",11,"Hard",1490,"Sikkim, India",
    "Iconic trek to Kanchenjunga viewpoint at 4,940 m.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,940 m"),
  t("roopkund-trek","Roopkund Mystery Lake Trek","india",9,"Hard",990,"Uttarakhand, India",
    "Trek to the high-altitude skeleton lake at 5,029 m.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "5,029 m"),
  t("har-ki-dun-trek","Har Ki Dun Valley Trek","india",8,"Moderate",890,"Uttarakhand, India",
    "Valley of the Gods cultural trek through ancient villages.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "3,566 m"),
  t("kashmir-great-lakes","Kashmir Great Lakes Trek","india",9,"Hard",1290,"Kashmir, India",
    "Seven alpine lakes in the Kashmir Himalaya.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "4,191 m"),
  t("zanskar-chadar-trek","Zanskar Chadar Frozen River Trek","india",11,"Challenging",1990,"Ladakh, India",
    "Walk the frozen Zanskar river in deep winter.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"], "3,390 m"),
  t("everest-darjeeling-tour","Darjeeling & Sikkim Tea Heritage Tour","india",8,"Easy",990,"Darjeeling, India",
    "Toy train, tea estates and monasteries with Kanchenjunga views.",
    ["Curated local experience","Permits & logistics handled end-to-end","Small-group fair-wage guiding"]),

  // ── Voluntourism Programs (School, Trust & Community) ──
  t("himalayan-community-school-teaching-and-youth-mentorship-14-days", "Himalayan Community School Teaching & Youth Mentorship – 14 Days", "trek", 14, "Easy", 890, "Gorkha / Solukhumbu",
    "Partner with rural Himalayan community schools to support English literacy, STEM workshops, and youth sports.",
    ["Rural school classroom support", "Homestay with local teacher families", "100% community trust reinvestment"], "2,100 m"),
  t("rural-health-and-sanitation-trust-support-program-10-days", "Rural Health & Sanitation Trust Support Program – 10 Days", "trek", 10, "Easy", 790, "Kavre / Dhading",
    "Collaborate with local Himalayan health trusts on hygiene education, clean-water station maintenance, and clinic outreach.",
    ["Community health trust partnership", "Clean water & sanitation workshops", "Cultural immersion in hill villages"], "1,900 m"),
  t("women-s-empowerment-and-micro-enterprise-trust-initiative-12-days", "Women's Empowerment & Micro-Enterprise Trust Initiative – 12 Days", "trek", 12, "Easy", 850, "Pokhara / Bandipur",
    "Support women-led weaving cooperatives, homestay hospitality training, and local trust micro-enterprise programs.",
    ["Women's cooperative mentorship", "Eco-tourism & financial literacy support", "Authentic hill-town homestay"], "1,400 m"),
  t("monastery-english-and-eco-education-volunteer-program-14-days", "Monastery English & Eco-Education Volunteer Program – 14 Days", "trek", 14, "Easy", 920, "Kathmandu / Pharping",
    "Teach conversational English and environmental stewardship to young monks and nuns alongside monastery cultural life.",
    ["Monastic school English exchange", "Leave-No-Trace eco-education", "Guided meditation & heritage walks"], "1,800 m"),
  t("sustainable-village-water-and-trail-conservation-project-10-days", "Sustainable Village Water & Trail Conservation Project – 10 Days", "trek", 10, "Moderate", 820, "Langtang / Helambu",
    "Work alongside local village conservation trusts to restore stone trails, plant native trees, and build refill stations.",
    ["Trail restoration & tree planting", "Plastic-free refill station build", "Local community trust partnership"], "2,600 m"),

  // ── Bhutan: full catalogue (Culture, Trekking, Festivals) ──
  ...bhutanCatalog(),
];
// ── Bhutan catalogue: Culture, Trekking and Festival packages ──
// All entries use category "bhutan" and a subCategory tag consumed by the
// /bhutan/:category page. Slugs follow `<name>-<days>-days` for stable
// deep-links (e.g. /treks/snowman-trek-29-days).

function bhutanTrip(
  slug: string,
  title: string,
  days: number,
  difficulty: Trip["difficulty"],
  priceFromUSD: number,
  region: string,
  summary: string,
  subCategory: BhutanSubCategory,
  maxAltitude?: string,
): Trip {
  return {
    slug,
    title,
    category: "bhutan",
    days,
    difficulty,
    priceFromUSD,
    region,
    subCategory,
    maxAltitude,
    heroImage: pickBhutanImage(subCategory, slug),
    bestSeason: "Mar–May & Sep–Nov",
    summary,
    highlights: [
      "Curated Bhutan experience with licensed local guide",
      "All Bhutan visa, SDF and permits handled end-to-end",
      "Small-group fair-wage guiding & premium hospitality",
    ],
    itinerary: makeItinerary(days, title),
  };
}

function bhutanCatalog(): Trip[] {
  return [
    // Culture Tours
    bhutanTrip("central-bhutan-tour-11-days", "Central Bhutan Tour", 11, "Easy", 3290, "Central Bhutan",
      "In-depth journey through Bhutan's spiritual heartland — Bumthang, Trongsa and Phobjikha valleys.", "culture", "3,420 m"),
    bhutanTrip("bhutan-bird-watching-tour-9-days", "Bhutan Bird Watching Tour", 9, "Easy", 2890, "Western & Central Bhutan",
      "A dedicated birding itinerary through Bhutan's rhododendron forests and black-necked crane wintering grounds.", "culture"),
    bhutanTrip("western-bhutan-tour-7-days", "Western Bhutan Tour", 7, "Easy", 2190, "Paro–Thimphu–Punakha",
      "Classic western Bhutan circuit: Tiger's Nest, Tashichho Dzong and Punakha Dzong at the river confluence.", "culture"),
    bhutanTrip("glimpses-of-bhutan-4-days", "Glimpses of Bhutan", 4, "Easy", 1490, "Paro–Thimphu",
      "A short introduction — Paro, Thimphu and the iconic Tiger's Nest monastery hike.", "culture"),
    bhutanTrip("eastern-bhutan-tour-7-days", "Eastern Bhutan Tour", 7, "Easy", 2390, "Eastern Bhutan",
      "Off-the-beaten-path eastern dzongs and Trashigang valley with fewer tourists and pristine culture.", "culture"),

    // Trekking Tours
    bhutanTrip("snowman-trek-29-days", "Snowman Trek", 29, "Challenging", 9490, "Northern Bhutan",
      "One of the world's toughest treks — 29 days across the high Bhutanese Himalaya crossing 11 passes above 4,500 m.", "trekking", "5,320 m"),
    bhutanTrip("laya-gasa-trek-19-days", "Laya Gasa Trek", 19, "Hard", 5590, "Northern Bhutan",
      "Remote semi-nomadic Laya village trek finishing at natural hot springs in Gasa.", "trekking", "5,005 m"),
    bhutanTrip("merak-sakten-trek-18-days", "Merak Sakten Trek", 18, "Hard", 4890, "Eastern Bhutan",
      "Brokpa nomad villages in far-eastern Bhutan — a recently opened, culturally intense trek.", "trekking", "4,200 m"),
    bhutanTrip("jhomolhari-trek-13-days", "Jhomolhari Trek", 13, "Hard", 4190, "Western Bhutan",
      "Classic Bhutanese high trek to the base of sacred Mt. Jhomolhari (7,326 m).", "trekking", "4,930 m"),
    bhutanTrip("bumthang-cultural-trek-13-days", "Bumthang Cultural Trek", 13, "Moderate", 3690, "Central Bhutan",
      "Gentle trek through Bhutan's spiritual heartland connecting ancient temples of the Bumthang valleys.", "trekking", "3,400 m"),
    bhutanTrip("dagala-thousand-lakes-trek-12-days", "Dagala Thousand Lakes Trek", 12, "Moderate", 3290, "Western Bhutan",
      "Lake-dotted ridge trek south of Thimphu with panoramic views of Bhutan's highest peaks.", "trekking", "4,720 m"),
    bhutanTrip("winter-thimphu-dechenphu-trek-11-days", "Winter Trek Seasons — Thimphu Dechenphu", 11, "Easy", 2890, "Western Bhutan",
      "Winter-friendly low-altitude ridge trek around Thimphu and Dechenphu with monastery visits.", "trekking", "3,200 m"),
    bhutanTrip("soi-yaksa-trek-11-days", "Soi Yaksa Trek", 11, "Moderate", 3090, "Western Bhutan",
      "Also known as the Jhomolhari Loop — a shorter alternative crossing high passes with alpine lakes.", "trekking", "4,700 m"),
    bhutanTrip("druk-path-trek-10-days", "Druk Path Trek", 10, "Moderate", 2790, "Paro–Thimphu",
      "Bhutan's classic short trek crossing high ridges between Paro and Thimphu with alpine lakes.", "trekking", "4,200 m"),
    bhutanTrip("samtegang-trek-4-days", "Samtegang Trek", 4, "Easy", 1290, "Western Bhutan",
      "A short, easy ridge trek through terraced farmland and Bhutanese village life — perfect first trek.", "trekking", "2,900 m"),

    // Festival Packages
    bhutanTrip("punakha-festival-7-days", "Punakha Festival", 7, "Easy", 2290, "Punakha",
      "Witness the Punakha Drubchen and Tshechu at the stunning riverside Punakha Dzong.", "festival"),
    bhutanTrip("changangkha-lhakhang-festival-thimphu-7-days", "Changangkha Lhakhang Festival Thimphu", 7, "Easy", 2290, "Thimphu",
      "Attend the sacred Changangkha Lhakhang festival in Thimphu with mask dances and rituals.", "festival"),
    bhutanTrip("druk-wangyel-festival-7-days", "Druk Wangyel Festival", 7, "Easy", 2390, "Dochula Pass",
      "Celebration at the Druk Wangyel Lhakhang atop Dochula pass with Himalayan panoramas.", "festival"),
    bhutanTrip("paro-festival-8-days", "Paro Festival", 8, "Easy", 2590, "Paro",
      "One of Bhutan's largest tshechus — five days of mask dances at Rinpung Dzong culminating in the Thongdrel unveiling.", "festival"),
    bhutanTrip("parkar-festival-8-days", "Parkar Festival", 8, "Easy", 2590, "Wangdue",
      "Local Parkar tshechu combined with a western Bhutan cultural tour.", "festival"),
    bhutanTrip("thimphu-festival-9-days", "Thimphu Festival", 9, "Easy", 2890, "Thimphu",
      "Bhutan's grandest tshechu at Tashichho Dzong — three days of sacred cham dances.", "festival"),
    bhutanTrip("jambay-lhakhang-tshechu-10-days", "Jambay Lhakhang Tshechu", 10, "Easy", 3190, "Bumthang",
      "Ancient fire ritual and midnight naked dance at the 7th-century Jambay Lhakhang in Bumthang.", "festival"),
    bhutanTrip("black-necked-crane-festival-11-days", "Black Necked Crane Festival", 11, "Easy", 3490, "Phobjikha",
      "Celebration of the arrival of the endangered black-necked cranes in Phobjikha valley.", "festival"),
    bhutanTrip("chorten-kora-festival-11-days", "Chorten Kora Festival", 11, "Easy", 3490, "Trashiyangtse",
      "Sacred pilgrimage circumambulation festival at the Chorten Kora stupa in far-eastern Bhutan.", "festival"),
    bhutanTrip("bumthang-ura-festival-12-days", "Bumthang Ura Festival", 12, "Easy", 3790, "Bumthang",
      "Ura Yakchoe festival with the unveiling of a sacred relic and traditional dances in the highland Ura valley.", "festival"),
    bhutanTrip("pakkling-festival-12-days", "Pakkling Festival", 12, "Easy", 3790, "Eastern Bhutan",
      "Local Pakkling tshechu combined with an eastern Bhutan cultural circuit.", "festival"),
    bhutanTrip("phongme-festival-12-days", "Phongme Festival", 12, "Easy", 3790, "Trashigang",
      "Remote Phongme village tshechu deep in eastern Bhutan — one of the least-visited festivals.", "festival"),
  ];
}

// Filter helper for Bhutan sub-category pages (/bhutan/culture, etc.)
export const bhutanTripsBySubCategory = (sub: BhutanSubCategory): Trip[] =>
  trips.filter((x) => x.category === "bhutan" && x.subCategory === sub);

// Title-case a slug into a human label ("everest-base-camp-trek-14-days" -> "Everest Base Camp Trek 14 Days")
const titleFromSlug = (slug: string) =>
  slug
    .split("-")
    .map((w) => (w.length <= 2 ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");

// Categorize a slug heuristically when no static catalog entry exists.
const categoryFromSlug = (slug: string): TripCategory => {
  if (/^(lhasa|tibet|kailash)/.test(slug)) return "tibet";
  if (/^(bhutan|druk|hidden-valley)/.test(slug)) return "bhutan";
  if (/(day-tour|hiking)/.test(slug)) return "day-trip";
  return "trek";
};

// Synthesize a graceful Trip fallback from the slug so any nav link renders without 404s.
const stubFromSlug = (slug: string): Trip => {
  const daysMatch = slug.match(/(\d+)-days?$/);
  const days = daysMatch ? parseInt(daysMatch[1], 10) : 10;
  const title = titleFromSlug(slug.replace(/-\d+-days?$/, ""));
  const category = categoryFromSlug(slug);
  return {
    slug,
    title,
    category,
    days,
    difficulty: "Moderate",
    priceFromUSD: 1290,
    region: category === "tibet" ? "Tibet" : category === "bhutan" ? "Bhutan" : "Nepal Himalaya",
    summary: `${title} — a curated Himalayan Sync adventure. Detailed itinerary and pricing will be confirmed by our team based on your travel dates and group size.`,
    highlights: [
      "Small-group, locally-guided experience",
      "Permits, transfers and accommodation handled end-to-end",
      "24/7 in-country support from our Kathmandu office",
    ],
    itinerary: makeItinerary(days, title),
    bestSeason: "Mar–May & Sep–Nov",
  };
};

export const tripBySlug = (slug: string): Trip =>
  trips.find((x) => x.slug === slug) ?? stubFromSlug(slug);

export const getTripBySlug = tripBySlug;


// ── Region landing pages ──
export interface Region {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  trips: string[]; // trip slugs
}

export const regions: Region[] = [
  { slug: "everest", name: "Everest Region", tagline: "The roof of the world",
    description: "Home to the world's highest peaks, Sherpa culture and the legendary trail to Everest Base Camp.",
    trips: ["everest-base-camp-trek", "everest-panorama-trek", "everest-view-heli-trek"] },
  { slug: "annapurna", name: "Annapurna Region", tagline: "Nepal's most loved trekking circuit",
    description: "Dramatic landscape diversity — from rhododendron forests to high desert and 5,000 m passes.",
    trips: ["annapurna-circuit-trek", "annapurna-base-camp-trek", "ghorepani-poon-hill-trek"] },
  { slug: "langtang", name: "Langtang Region", tagline: "Close to Kathmandu, far from the crowds",
    description: "Alpine valleys, Tamang Buddhist culture and views over the Tibetan border.",
    trips: ["langtang-valley-trek", "tamang-heritage-trail"] },
  { slug: "manaslu", name: "Manaslu Region", tagline: "Wild restricted-area trekking",
    description: "Circuit around the world's 8th highest mountain — remote, raw and culturally rich.",
    trips: ["manaslu-circuit-trek", "tsum-valley-trek"] },
];

export const regionBySlug = (slug: string) => regions.find((x) => x.slug === slug);

// ── Company pages ──
export interface CompanyPage {
  slug: string;
  title: string;
  intro: string;
  body: { heading: string; text: string }[];
}

export const companyPages: CompanyPage[] = [
  { slug: "about-us", title: "About Us",
    intro: "Himalayan Sync is a Nepal-licensed adventure operator built by local guides for travellers who want depth, safety and authentic mountain experiences.",
    body: [
      { heading: "Our story", text: "Founded by long-time Himalayan guides, we've curated routes across Nepal, Bhutan and Tibet with a focus on small groups, fair guide wages and meaningful cultural exchange." },
      { heading: "Why we exist", text: "The Himalaya deserves operators who care as much about porters and villages as they do about photos. We're built around that ethos." },
    ]},
  { slug: "meet-our-team", title: "Meet Our Team",
    intro: "Our team is led by certified mountain guides, expedition leaders and trip designers who have walked every route we sell.",
    body: [
      { heading: "Lead guides", text: "All lead guides are licensed by Nepal's Ministry of Tourism, Wilderness First Responder certified, and have at least 8 years of high-altitude experience." },
      { heading: "Office team", text: "Our planners in Kathmandu and Pokhara handle permits, logistics and 24/7 in-country support." },
    ]},
  { slug: "why-choose-us", title: "Why Choose Us",
    intro: "Three things set us apart: real local expertise, transparent pricing and a no-shortcuts safety culture.",
    body: [
      { heading: "Local-owned, locally guided", text: "Every guide and porter on our team is Nepali, fairly paid and insured." },
      { heading: "Transparent pricing", text: "What you see is what you pay. No hidden permit upcharges, no surprise extras at altitude." },
      { heading: "Safety first", text: "Pulse oximeters on every trek, satellite comms above 4,000 m, helicopter evacuation insurance support." },
    ]},
  { slug: "our-affiliations", title: "Our Affiliations",
    intro: "We work within a network of trusted Nepali industry bodies and international partners.",
    body: [
      { heading: "Industry memberships", text: "Member of TAAN (Trekking Agencies' Association of Nepal), NMA (Nepal Mountaineering Association) and NATTA." },
      { heading: "International partners", text: "Affiliated with the Adventure Travel Trade Association and partnered with insurance providers offering Himalayan-specific coverage." },
    ]},
  { slug: "legal-documents", title: "Legal Documents",
    intro: "All operating licenses and registrations are publicly available — ask anytime for digital copies.",
    body: [
      { heading: "Company registration", text: "Registered under the Office of the Company Registrar of Nepal, with full tax compliance (PAN/VAT)." },
      { heading: "Tourism license", text: "Licensed trekking and tour operator under Nepal's Ministry of Culture, Tourism and Civil Aviation." },
    ]},
  { slug: "privacy-policy", title: "Privacy Policy",
    intro: "Himalayan Sync is committed to protecting your privacy and personal data across all bookings and inquiries.",
    body: [
      { heading: "Information We Collect", text: "We collect full legal name, passport scans, photographs, flight itineraries, insurance details, and health declarations for government permits and high-altitude safety." },
      { heading: "How We Use Your Data", text: "Your data is used strictly for trekking permits (TIMS, National Parks, Tibet Permits, Indian ILP/PAP), domestic flights, lodging, and emergency medical rescue." },
      { heading: "Data Protection & Rights", text: "Data is encrypted and never sold or traded. Contact our Data Protection Officer at info@himalayansync.com." },
    ]},
  { slug: "terms-and-conditions", title: "Terms and Conditions",
    intro: "Official terms and conditions governing all bookings with Himalayan Sync across Nepal, Bhutan, Tibet, and India.",
    body: [
      { heading: "Booking & Deposits", text: "Nepal trips require a 20% non-refundable deposit. Bhutan, Tibet, and India trips require a 30% non-refundable deposit." },
      { heading: "Cancellation Policy", text: "Nepal: Cancellations 20+ days prior forfeit 20% deposit; less than 20 days is 100% non-refundable. Bhutan/Tibet/India: Cancellations 30+ days prior forfeit 30% deposit; less than 30 days is 100% non-refundable." },
      { heading: "Rescheduling & Flight Delays", text: "One complimentary reschedule for Nepal 20+ days prior. Clients are advised to budget 1-2 buffer days and helicopter charter funds ($550/person) for mountain weather delays." },
    ]},
  { slug: "liability-waiver", title: "Liability Waiver & Assumption of Risk",
    intro: "Mandatory participant agreement acknowledging high-altitude mountain risks and safety authority.",
    body: [
      { heading: "Acknowledgment of Inherent Risks", text: "High altitude illnesses (AMS, HAPE, HACE), rugged terrain, avalanches, weather delays, and remote medical limitations." },
      { heading: "Mandatory Insurance & Guide Authority", text: "Trekkers must possess comprehensive insurance covering high-altitude helicopter rescue. Trip leaders retain final safety authority." },
    ]},
  { slug: "customer-reviews", title: "Customer Reviews",
    intro: "Every review on our site is from a verified guest. Our average across TripAdvisor and Google sits at 4.9/5.",
    body: [
      { heading: "What guests say", text: "Travellers consistently highlight our guides' knowledge, the food quality in tea-houses, and the smooth permit/logistics handling." },
      { heading: "Leave a review", text: "We invite every guest to share honest feedback — it's how we keep improving year after year." },
    ]},
  { slug: "contact-us", title: "Contact Us",
    intro: "Speak with a real human trip planner — usually within 4 hours, 7 days a week.",
    body: [
      { heading: "Reach us", text: "Email himalayansynctreks@gmail.com or WhatsApp +977 980-8775138. Visit our office in Thamel, Kathmandu by appointment." },
      { heading: "Plan your trip", text: "Tell us your dates, fitness level and dream peaks — we'll send back a tailored itinerary within 24 hours." },
    ]},
];

export const companyBySlug = (slug: string) => companyPages.find((x) => x.slug === slug);
