const fs = require("fs");
const path = require("path");

const catPath = "C:/Users/kiran karki/Desktop/himalayan-sync/src/data/tripCatalog.ts";
let cat = fs.readFileSync(catPath, "utf8").replace(/\r\n/g, "\n");

// Missing new luxury/master catalog entries from Himalayan_Luxury_and_Adventure_Master_Catalog.pdf
const newEntries = [
  // Nepal NEW Luxury Treks
  { slug: "luxury-upper-mustang-trek-jeep-tour-10-days", title: "Luxury Upper Mustang Trek / Jeep Tour – 10 Days", cat: "trek", days: 10, diff: "Moderate", price: 3290, reg: "Mustang", sum: "Private 4WD & boutique heritage stays across the forbidden kingdom of Lo Manthang.", hl: ["Lo Manthang walled city", "4WD private jeep comfort", "Boutique Mustang lodges"], alt: "3,840 m" },
  { slug: "luxury-ghorepani-poon-hill-trek-7-days", title: "Luxury Ghorepani Poon Hill Trek – 7 Days", cat: "trek", days: 7, diff: "Easy", price: 1490, reg: "Annapurna", sum: "Poon Hill sunrise paired with the finest comfort lodges in Ghandruk and Pokhara.", hl: ["Poon Hill sunrise (3,210 m)", "Luxury mountain lodges", "5-star Pokhara lakeside retreat"], alt: "3,210 m" },
  { slug: "luxury-mardi-himal-trek-6-days", title: "Luxury Mardi Himal Trek – 6 Days", cat: "trek", days: 6, diff: "Moderate", price: 1590, reg: "Annapurna", sum: "Upgraded Annapurna ridge trek with premier lodges and private Pokhara transfers.", hl: ["Mardi Himal Viewpoint", "Machhapuchhre close-ups", "Upgraded lodge & spa recovery"], alt: "4,200 m" },
  { slug: "luxury-annapurna-base-camp-trek-heli-return-12-days", title: "Luxury Annapurna Base Camp Trek (with Heli Return) – 12 Days", cat: "trek", days: 12, diff: "Moderate", price: 3490, reg: "Annapurna", sum: "Trek into the Annapurna Sanctuary with comfort lodges and a scenic helicopter flight out.", hl: ["ABC Sanctuary (4,130 m)", "Helicopter return to Pokhara", "5-star Pokhara & Kathmandu stays"], alt: "4,130 m" },
  { slug: "luxury-manaslu-circuit-trek-heli-option-12-days", title: "Luxury Manaslu Circuit Trek (with Heli Option) – 12 Days", cat: "trek", days: 12, diff: "Challenging", price: 3690, reg: "Manaslu", sum: "Remote Manaslu circuit with best-available private rooms and helicopter exit option.", hl: ["Larkya La Pass (5,160 m)", "Private guide & chef support", "Optional heli transfer"], alt: "5,160 m" },
  { slug: "luxury-langtang-valley-trek-heli-option-8-days", title: "Luxury Langtang Valley Trek (with Heli Option) – 8 Days", cat: "trek", days: 8, diff: "Moderate", price: 2490, reg: "Langtang", sum: "Closest Himalayan glacier valley to Kathmandu with comfort upgrades and optional heli return.", hl: ["Kyanjin Ri panorama", "Comfort lodge upgrades", "Optional helicopter return"], alt: "4,773 m" },
  { slug: "everest-vip-executive-heli-trek-6-days", title: "Everest VIP / Executive Heli Trek – 6 Days", cat: "trek", days: 6, diff: "Easy", price: 4890, reg: "Khumbu", sum: "Executive-paced Everest trek with luxury lodges and private helicopter sectors.", hl: ["Everest View Hotel & Kongde", "Private helicopter flightseeing", "5-star Kathmandu hospitality"], alt: "3,880 m" },
  { slug: "everest-base-camp-gokyo-lakes-heli-trek-14-days", title: "Everest Base Camp & Gokyo Lakes Heli Trek – 14 Days", cat: "trek", days: 14, diff: "Challenging", price: 4690, reg: "Khumbu", sum: "Combine Gokyo Lakes and Everest Base Camp with luxury lower-valley stays and heli return.", hl: ["Gokyo Lakes & EBC", "Comfort Sherpa lodges", "Helicopter return to Kathmandu"], alt: "5,545 m" },
  { slug: "annapurna-thermal-springs-alpine-wellness-trek-9-days", title: "Annapurna Thermal Springs & Alpine Wellness Trek – 9 Days", cat: "trek", days: 9, diff: "Easy", price: 1890, reg: "Annapurna", sum: "Restorative Himalayan trekking combining Jhinu Danda and Tatopani hot springs with wellness lodges.", hl: ["Natural Himalayan hot springs", "Guided breathwork & recovery", "Scenic Annapurna foothills"], alt: "3,210 m" },
  // Nepal NEW Luxury Tours
  { slug: "kathmandu-pokhara-chitwan-luxury-safari-tour-8-days", title: "Kathmandu, Pokhara & Chitwan Luxury Safari Tour – 8 Days", cat: "day-trip", days: 8, diff: "Easy", price: 2490, reg: "Kathmandu / Pokhara / Chitwan", sum: "Nepal's golden triangle in 5-star heritage hotels, lakeside resorts, and luxury jungle lodges.", hl: ["5-star Kathmandu heritage stay", "Pokhara lakeside & Sarangkot sunrise", "Chitwan luxury wildlife safari"], alt: "1,600 m" },
  { slug: "luxury-mustang-overland-4wd-helicopter-tour-9-days", title: "Luxury Mustang Overland / 4WD & Helicopter Tour – 9 Days", cat: "trek", days: 9, diff: "Easy", price: 4290, reg: "Mustang", sum: "Traverse Upper Mustang by private 4WD Land Cruiser and scenic helicopter.", hl: ["Lo Manthang royal palace", "Private 4WD & heli sector", "Boutique Mustang accommodation"], alt: "3,840 m" },
  { slug: "luxury-lumbini-buddhist-heritage-wellness-tour-5-days", title: "Luxury Lumbini Buddhist Heritage & Wellness Tour – 5 Days", cat: "day-trip", days: 5, diff: "Easy", price: 1290, reg: "Lumbini", sum: "Private spiritual retreat to the birthplace of Lord Buddha with luxury wellness hospitality.", hl: ["Maya Devi Temple private tour", "Monastic peace park meditation", "Domestic flights & 5-star stay"], alt: "150 m" },
  { slug: "kathmandu-valley-luxury-wellness-hilltop-retreat-tour-5-days", title: "Kathmandu Valley Luxury Wellness & Hilltop Retreat Tour – 5 Days", cat: "day-trip", days: 5, diff: "Easy", price: 1390, reg: "Dhulikhel / Nagarkot", sum: "Hilltop Himalayan panorama retreat in Dhulikhel and Nagarkot with spa and heritage excursions.", hl: ["Dwarika's / luxury hilltop resort", "UNESCO heritage private guide", "Sunrise Himalayan views"], alt: "2,175 m" },
  { slug: "luxury-muktinath-pilgrimage-helicopter-tour-3-days", title: "Luxury Muktinath Pilgrimage Helicopter Tour – 3 Days", cat: "day-trip", days: 3, diff: "Easy", price: 2890, reg: "Mustang", sum: "Private helicopter pilgrimage to sacred Muktinath Temple with luxury Pokhara & Kathmandu stays.", hl: ["Direct heli landing near Muktinath", "VIP temple darshan assistance", "5-star Pokhara resort"], alt: "3,800 m" },
  { slug: "annapurna-base-camp-luxury-helicopter-tour-1-day", title: "Annapurna Base Camp Luxury Helicopter Tour – 1 Day", cat: "day-trip", days: 1, diff: "Easy", price: 490, reg: "Annapurna", sum: "Fly from Pokhara directly into the amphitheater of Annapurna Base Camp in a single morning.", hl: ["Landing at Annapurna Base Camp (4,130m)", "360° Machhapuchhre & Annapurna views", "Private or seat-share charter"], alt: "4,130 m" },
  // Bhutan NEW Luxury Tours & Treks
  { slug: "bhutan-luxury-cultural-wellness-tour-7-days", title: "Bhutan Luxury Cultural & Wellness Tour – 7 Days", cat: "bhutan", days: 7, diff: "Easy", price: 4290, reg: "Paro, Thimphu & Punakha", sum: "Curated luxury Bhutan journey featuring 5-star lodges, traditional hot-stone baths, and Tiger's Nest.", hl: ["Tiger's Nest Monastery hike", "Luxury boutique resorts", "SDF & private guide included"], alt: "3,120 m" },
  { slug: "bhutan-luxury-valley-hopping-tour-11-days", title: "Bhutan Luxury Valley Hopping Tour – 11 Days", cat: "bhutan", days: 11, diff: "Easy", price: 6490, reg: "Paro, Punakha, Gangtey & Bumthang", sum: "Cross Bhutan's dramatic valleys in ultra-comfort lodges from Paro to spiritual Bumthang.", hl: ["Gangtey & Phobjikha Valley", "Bumthang ancient temples", "5-star lodge collection"], alt: "3,300 m" },
  { slug: "luxury-druk-path-glamping-trek-7-days", title: "Luxury Druk Path Glamping Trek – 7 Days", cat: "bhutan", days: 7, diff: "Moderate", price: 4690, reg: "Paro – Thimphu", sum: "Bhutan's classic ridge trek upgraded with luxury heated glamping tents and private chef service.", hl: ["High alpine lakes", "Luxury glamping camp crew", "Views of Mt. Gangkar Puensum"], alt: "4,210 m" },
  { slug: "bhutan-luxury-helicopter-tigers-nest-tour-6-days", title: "Bhutan Luxury Helicopter & Tiger's Nest Tour – 6 Days", cat: "bhutan", days: 6, diff: "Easy", price: 6890, reg: "Paro & Punakha", sum: "Scenic helicopter transfers over Bhutan's emerald valleys paired with Tiger's Nest & 5-star stays.", hl: ["Private Bhutan heli flightseeing", "Taktsang (Tiger's Nest) hike", "All SDF & visa included"], alt: "3,120 m" },
  { slug: "luxury-bhutan-festival-heritage-tour-8-days", title: "Luxury Bhutan Festival & Heritage Tour – 8 Days", cat: "bhutan", days: 8, diff: "Easy", price: 4890, reg: "Paro / Thimphu", sum: "Witness sacred masked Tshechu festival dances with VIP cultural access and luxury hospitality.", hl: ["Paro / Thimphu Tshechu festival", "Luxury heritage hotels", "Punakha Dzong & Dochula Pass"], alt: "3,150 m" },
  // India NEW Luxury Tours
  { slug: "luxury-golden-triangle-tour-oberoi-taj-6-days", title: "Luxury Golden Triangle Tour (Oberoi / Taj Edition) – 6 Days", cat: "india", days: 6, diff: "Easy", price: 2490, reg: "Delhi, Agra & Jaipur", sum: "Experience Delhi, the Taj Mahal, and Jaipur staying at iconic Oberoi and Taj palace hotels.", hl: ["Oberoi Amarvilas Taj view", "Private chauffeur & historian", "Amber Fort royal experience"], alt: "430 m" },
  { slug: "luxury-ladakh-himalayas-glamping-tour-8-days", title: "Luxury Ladakh & Himalayas Glamping Tour – 8 Days", cat: "india", days: 8, diff: "Easy", price: 2990, reg: "Ladakh", sum: "Explore Nubra Valley, Pangong Lake, and ancient Ladakhi monasteries from luxury eco-glamping camps.", hl: ["Pangong Tso & Nubra Valley", "Luxury heated glamping camps", "Thiksey & Hemis monasteries"], alt: "5,359 m" },
  { slug: "luxury-india-tiger-safari-7-days", title: "Luxury India Tiger Safari (Ranthambore / Bandhavgarh) – 7 Days", cat: "india", days: 7, diff: "Easy", price: 3290, reg: "Ranthambore / Bandhavgarh", sum: "Private luxury jungle lodges and naturalist-led 4x4 safaris in India's premier tiger reserves.", hl: ["Private 4x4 tiger safaris", "Luxury wilderness lodges", "Expert wildlife naturalists"], alt: "500 m" },
  { slug: "luxury-varanasi-spiritual-ganges-tour-5-days", title: "Luxury Varanasi & Spiritual Ganges Tour – 5 Days", cat: "india", days: 5, diff: "Easy", price: 1590, reg: "Varanasi", sum: "Private dawn boat rides on the Ganges, evening Aarti rituals, and palace riverfront hospitality.", hl: ["Private sunrise Ganges boat", "VIP Ganga Aarti viewing", "Sarnath Buddhist heritage"], alt: "80 m" },
  { slug: "luxury-palaces-on-wheels-maharajas-express-8-days", title: "Luxury Palaces on Wheels / Maharajas' Express – 8 Days", cat: "india", days: 8, diff: "Easy", price: 6990, reg: "Rajasthan & Agra", sum: "Royal rail journey across India's palaces and forts aboard the world's most luxurious train.", hl: ["Private luxury train cabin", "Royal palace excursions", "All-inclusive fine dining"], alt: "430 m" },
  // Tibet NEW Luxury Tours & Treks
  { slug: "lhasa-luxury-heritage-palace-tour-6-days", title: "Lhasa Luxury Heritage & Palace Tour – 6 Days", cat: "tibet", days: 6, diff: "Easy", price: 2490, reg: "Lhasa, Tibet", sum: "Discover Potala Palace, Jokhang Temple, and Sera Monastery with 5-star St. Regis / Shangri-La stays.", hl: ["5-star Lhasa luxury hotel", "Private Tibet Travel Permit & guide", "Potala Palace & Yamdrok Lake"], alt: "3,650 m" },
  { slug: "kathmandu-to-lhasa-luxury-overland-flight-tour-8-days", title: "Kathmandu to Lhasa Luxury Overland & Flight Tour – 8 Days", cat: "tibet", days: 8, diff: "Moderate", price: 3190, reg: "Kathmandu – Lhasa", sum: "Cross the Tibetan plateau in private luxury SUVs with boutique stops and return flight.", hl: ["Private luxury 4WD SUV", "Shigatse & Gyantse heritage", "Tibet permits & visa handled"], alt: "5,220 m" },
  { slug: "lhasa-to-everest-base-camp-luxury-overland-tour-9-days", title: "Lhasa to Everest Base Camp Luxury Overland Tour – 9 Days", cat: "tibet", days: 9, diff: "Moderate", price: 3590, reg: "Lhasa – EBC North", sum: "Journey from Lhasa to Everest North Base Camp with top-tier comfort hotels and oxygen-equipped SUVs.", hl: ["North Face Everest Base Camp", "Oxygen-equipped luxury SUV", "Potala Palace & Rongbuk"], alt: "5,150 m" },
  { slug: "luxury-mount-kailash-lake-manasarovar-pilgrimage-13-days", title: "Luxury Mount Kailash & Lake Manasarovar Pilgrimage – 13 Days", cat: "tibet", days: 13, diff: "Challenging", price: 4990, reg: "Western Tibet", sum: "Sacred Kailash & Manasarovar pilgrimage with upgraded vehicles, medical oxygen, and optional heli access.", hl: ["Sacred Lake Manasarovar", "Mount Kailash Kora (5,630m)", "Private logistics & oxygen support"], alt: "5,630 m" },
  // Multi-Country NEW Luxury Tours
  { slug: "luxury-nepal-bhutan-himalayan-escape-11-days", title: "Luxury Nepal & Bhutan Himalayan Escape – 11 Days", cat: "trek", days: 11, diff: "Easy", price: 5490, reg: "Nepal & Bhutan", sum: "Seamless twin-kingdom luxury escape pairing Kathmandu & Pokhara with Paro & Punakha.", hl: ["5-star Nepal & Bhutan resorts", "Tiger's Nest & Everest flight", "All Bhutan SDF & flights included"], alt: "3,120 m" },
  { slug: "luxury-nepal-tibet-roof-of-the-world-tour-11-days", title: "Luxury Nepal & Tibet Roof of the World Tour – 11 Days", cat: "tibet", days: 11, diff: "Easy", price: 4290, reg: "Nepal & Tibet", sum: "Kathmandu's living heritage connected by scenic trans-Himalayan flight to 5-star Lhasa.", hl: ["Trans-Himalayan flight over Everest", "5-star hotels in both kingdoms", "Potala Palace & Kathmandu UNESCO sites"], alt: "3,650 m" },
  { slug: "grand-himalayan-luxury-odyssey-16-days", title: "The Grand Himalayan Luxury Odyssey (Nepal, Bhutan & Tibet) – 16 Days", cat: "trek", days: 16, diff: "Easy", price: 8990, reg: "Nepal, Bhutan & Tibet", sum: "The ultimate three-kingdom luxury expedition across the roofs of Nepal, Tibet, and Bhutan.", hl: ["Three Himalayan kingdoms in 5-star style", "All visas, SDF & permits included", "Private guides & flightseeing"], alt: "3,850 m" },
];

const linesToInsert = [];
for (const e of newEntries) {
  if (!cat.includes(`"${e.slug}"`)) {
    linesToInsert.push(
      `  t(${JSON.stringify(e.slug)}, ${JSON.stringify(e.title)}, ${JSON.stringify(e.cat)}, ${e.days}, ${JSON.stringify(e.diff)}, ${e.price}, ${JSON.stringify(e.reg)}, ${JSON.stringify(e.sum)}, ${JSON.stringify(e.hl)}, ${JSON.stringify(e.alt)}),`
    );
  }
}

if (linesToInsert.length > 0) {
  const marker = "\n];\n\nexport const tripBySlug";
  if (cat.includes(marker)) {
    cat = cat.replace(
      marker,
      `\n\n  // ── Master Catalog Luxury & Cross-Border Additions ──\n${linesToInsert.join("\n")}${marker}`
    );
  }
}

// Sync key headline prices in tripCatalog.ts with PDF 2-3 Pax Anchor prices
const priceSync = {
  "everest-base-camp-trek": 1450,
  "everest-base-camp-trek-14-days": 1450,
  "everest-panorama-trek-9-days": 1150,
  "everest-view-heli-trek-8-days": 1990,
  "everest-base-camp-trek-with-helicopter-return-12-days": 2250,
  "gokyo-lake-trek-13-days": 1390,
  "gokyo-and-renjo-la-pass-trek-14-days": 1550,
  "gokyo-to-everest-base-camp-trek-17-days": 1690,
  "gokyo-to-everest-base-camp-trek-with-heli-return-15-days": 2490,
  "everest-base-camp-trek-without-lukla-flight-17-days": 1390,
  "everest-base-camp-with-island-peak-19-days": 3450,
  "everest-three-passes-trek-20-days": 1850,
  "everest-high-passes-and-island-peak-23-days": 3950,
  "langtang-valley-trek": 790,
  "langtang-valley-trek-10-days": 790,
  "langtang-valley-ganja-la-pass-trek-14-days": 1750,
  "langtang-helambu-trek-17-days": 1290,
  "ghorepani-poon-hill-trek-5-days": 540,
  "mardi-himal-trek-7-days": 620,
  "annapurna-base-camp-trek": 990,
  "annapurna-circuit-trek": 1190,
  "manaslu-circuit-trek": 1250,
  "manaslu-tsum-valley-trek-19-days": 1590,
  "makalu-base-camp-trek-18-days": 2090,
  "kanchenjunga-base-camp-trek": 2290,
  "upper-mustang-trek": 2190,
  "tashi-lapcha-pass-trek": 2790,
  "abc-north": 1090,
  "annapurna-base-camp-north-trek": 1090,
  "luxury-everest-base-camp": 3690,
  "luxury-annapurna-view": 1990,
  "luxury-gokyo-and-renjo-la-pass-trek": 3190,
  "luxury-upper-dolpo-trek": 5490,
  "luxury-annapurna-circuit-with-tilicho-lake-trek": 2890,
  "luxury-annapurna-circuit-trek": 2750,
};

for (const [slug, price] of Object.entries(priceSync)) {
  const re = new RegExp(`(t\\("${slug}",\\s*"[^"]+",\\s*"[^"]+",\\s*\\d+,\\s*"[^"]+",\\s*)(\\d+)`);
  cat = cat.replace(re, `$1${price}`);
}

fs.writeFileSync(catPath, cat, "utf8");
console.log(`Added ${linesToInsert.length} new entries and synced anchor prices in tripCatalog.ts`);
