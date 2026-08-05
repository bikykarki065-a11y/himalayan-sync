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
  t("langtang-valley-trek", "Langtang Valley Trek", "trek", 10, "Moderate", 980, "Langtang",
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
  t("luxury-everest-base-camp", "Luxury Everest Base Camp", "trek", 12, "Moderate", 3990, "Khumbu",
    "The EBC experience upgraded — boutique mountain lodges, oxygen, gourmet meals and helicopter return.",
    ["Premium Yeti Mountain Home lodges", "Helicopter return to Lukla", "Personal oxygen support"], "5,545 m"),
  t("luxury-annapurna-view", "Luxury Annapurna View", "trek", 9, "Easy", 2390, "Annapurna",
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
  t("annapurna-circuit-trek", "Annapurna Circuit Trek", "trek", 16, "Hard", 1290, "Annapurna",
    "The original Himalayan circuit — high passes, hot springs and dramatic ecological transitions.",
    ["Cross Thorong La (5,416 m)", "Sacred Muktinath temple", "Hot springs at Tatopani"], "5,416 m"),
  t("annapurna-base-camp-trek", "Annapurna Base Camp Trek", "trek", 13, "Moderate", 1190, "Annapurna",
    "Walk into a natural Himalayan amphitheatre ringed by 7,000–8,000 m peaks.",
    ["Annapurna Sanctuary (4,130 m)", "Sunrise from Poon Hill optional add-on", "Rhododendron forests in spring"], "4,130 m"),
  t("ghorepani-poon-hill-trek", "Ghorepani Poon Hill Trek", "trek", 9, "Easy", 790, "Annapurna",
    "Nepal's best short trek — Poon Hill sunrise, Gurung villages and spring rhododendrons.",
    ["Sunrise from Poon Hill (3,210 m)", "Ghandruk Gurung village", "Perfect first-Himalaya trek"], "3,210 m"),
  t("tamang-heritage-trail", "Tamang Heritage Trail", "trek", 11, "Moderate", 990, "Langtang",
    "An off-the-beaten-path cultural trek through Tibetan-influenced Tamang villages.",
    ["Tatopani hot springs", "Nagthali Danda viewpoint", "Authentic homestay nights"], "3,165 m"),
  t("manaslu-circuit-trek", "Manaslu Circuit Trek", "trek", 15, "Hard", 1590, "Manaslu",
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
  { slug: "terms-and-conditions", title: "Terms and Conditions",
    intro: "Clear, fair terms that protect both you and us. Full document available on request.",
    body: [
      { heading: "Booking & deposits", text: "A 20% non-refundable deposit confirms your trip. Balance is due 30 days before departure." },
      { heading: "Cancellations", text: "Cancellation 30+ days before departure: deposit forfeit only. Less than 30 days: graduated cancellation fees apply." },
      { heading: "Force majeure", text: "Trip modifications due to weather, political or natural events follow industry-standard force majeure handling." },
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
