import { ItineraryPackageData, FAQItem } from "@/data/itineraryCatalog";
import { getTrekCardImage } from "@/data/himalayanPhotos";
import { resolveSlotPricing } from "@/data/pricingMatrix";
import { getDesktopItinerary } from "@/data/desktopItineraries";

export interface ComparisonCardItem {
  badgeType: "Package Duration Difference" | "Easier Version" | "Harder Version" | "Luxury Version";
  title: string;
  slug: string;
  days: number;
  maxAltitude: string;
  difficulty: string;
  startingPrice: number;
  reason: string;
  image: string;
}

export interface TrekSectionsResolved {
  whyChooseTitle: string;
  whyChooseText: string;
  highlights: string[];
  bestSeason: {
    title: string;
    summary: string;
    spring: string;
    autumn: string;
    winter: string;
    monsoon: string;
    bestMonths: string;
  };
  whoThisIsFor: string[];
  whoShouldNot: string[];
  daySummaries: { day: number; title: string; altitude?: string }[];
  accommodation: {
    title: string;
    summary: string;
    details: string[];
  };
  food: {
    title: string;
    summary: string;
    details: string[];
  };
  transportation: {
    title: string;
    summary: string;
    details: string[];
  };
  safetyNotes: {
    title: string;
    summary: string;
    details: string[];
  };
  bookingInfo: {
    title: string;
    summary: string;
    details: string[];
  };
  inclusions: string[];
  exclusions: string[];
  costAndPrice: {
    costRanges: { type: string; price: string; desc: string }[];
    budgetBreakdown: { item: string; cost: string; note: string }[];
    optionalUpgrades: { item: string; price: string }[];
  };
  faqs: FAQItem[];
  closingExcerpt: string;
  comparisonCards: ComparisonCardItem[];
  groupTiers: { pax: string; price: string; usdPrice?: number; minPax?: number; highlight?: boolean; custom?: boolean; note?: string }[];
}

function extractSectionText(fullText: string, startKey: RegExp, endKey: RegExp): string {
  if (!fullText) return "";
  const startMatch = fullText.match(startKey);
  if (!startMatch || startMatch.index === undefined) return "";
  const afterStart = fullText.slice(startMatch.index + startMatch[0].length);
  const endMatch = afterStart.match(endKey);
  const endIdx = endMatch && endMatch.index !== undefined ? endMatch.index : afterStart.length;
  return afterStart
    .slice(0, endIdx)
    .replace(/\s*\b\d+\.\s*$/, "")
    .trim();
}

export function resolveTrekSections(
  packageDoc: ItineraryPackageData | null,
  slug: string,
  title: string,
  durationDays: number,
  basePrice: number,
  region: string,
  maxAltitude: string,
  difficulty: string
): TrekSectionsResolved {
  const fullText = packageDoc?.fullDocumentText || "";

  // 1. Why Choose
  const baseTitleForWhy = title.replace(/\s*[–—-]?\s*\d+\s*Days?$/i, "").trim() || title;
  const whyChooseTitle = `Why Choose the ${durationDays}-Day ${baseTitleForWhy}?`;
  const rawWhyChoose =
    packageDoc?.whyChoose ||
    extractSectionText(
      fullText,
      /Why Choose[^\n]*/i,
      /Key Highlights|Difficulty Level|Best Season/i
    ) ||
    `${title} is one of the world's premier mountain journeys, offering an unmatched immersion into high-altitude landscapes, authentic Sherpa and Gurung cultural traditions, and sweeping panoramic views across 8,000-meter peaks. Handcrafted by local Sherpa guides with strict acclimatization pacing, this journey balances safety, raw beauty, and genuine wilderness solace.`;

  // 2. Key Highlights
  const defaultHighlights = [
    `Stunning panoramic vistas of Himalayan giants and surrounding snow-capped peaks`,
    `Trek through sacred Buddhist monasteries, mani walls, and prayer-flag adorned high passes`,
    `Handcrafted acclimatization schedule designed by certified High-Altitude Mountain Guides`,
    `Warm hospitality and traditional cuisine in local family-run mountain teahouses`,
    `Reach maximum elevation of ${maxAltitude} with comprehensive oximeter safety monitoring`,
    `All permits, national park entry logistics, and guide/porter services handled end-to-end`,
  ];
  const highlights =
    packageDoc?.highlights && packageDoc.highlights.length >= 3
      ? packageDoc.highlights
      : defaultHighlights;

  // 3. Best Season
  const bestSeason = {
    title: `Best Season for ${title}`,
    summary: `Trekking in the Himalayas is heavily shaped by seasonal weather patterns. The two golden windows are Spring and Autumn, offering pristine visibility, comfortable daytime temperatures, and stable high-altitude conditions.`,
    spring: `March to May: Stable sunny weather, mild temperatures, and vibrant hillsides covered in blooming rhododendron and magnolia forests. Superb climbing and photography conditions.`,
    autumn: `September to November: The premier trekking season with crystal-clear skies, crisp mountain air, and post-monsoon mountain panoramas at their absolute sharpest.`,
    winter: `December to February: Clear blue skies with crisp sunny days, but sub-zero night temperatures and heavy snow at high camps. Demands high-grade cold weather gear.`,
    monsoon: `June to August: Heavy rain in lower valleys and obscured mountain views. Not recommended except for rain-shadow regions like Upper Mustang and Dolpo.`,
    bestMonths: `April, May, October, and November are the prime trekking months for ${title}.`,
  };

  // 4. Who This Trek Is For
  const whoThisIsFor = [
    `Adventure seekers and hikers with moderate to good cardiovascular fitness.`,
    `Trekkers wanting a true high-altitude Himalayan route with safe, structured acclimatization.`,
    `Photographers, nature lovers, and cultural explorers eager to experience authentic mountain communities.`,
    `Hikers comfortable walking 5 to 7 hours daily over rocky paths, stone steps, and high alpine trails.`,
    `Solo travelers, couples, or small private groups looking for a fully-supported local guide expedition.`,
  ];

  // 5. Who Should Not Do This Trek
  const whoShouldNot = [
    `Individuals with severe untreated cardiopulmonary conditions, asthma, or circulatory complications.`,
    `Travelers looking for 5-star hotel luxury amenities at 4,000 meters (accommodation is basic authentic teahouses).`,
    `Hikers unable or unwilling to hike 5 to 8 hours daily over steep uneven terrain.`,
    `Anyone expecting continuous high-speed Wi-Fi and urban conveniences throughout high mountain passes.`,
  ];

  // 6. Day Summary (Short Overview)
  const desktopDoc = getDesktopItinerary(slug);
  let daySummaries: { day: number; title: string; altitude?: string }[] = [];
  if (desktopDoc?.daySummaries && desktopDoc.daySummaries.length > 0) {
    daySummaries = desktopDoc.daySummaries.map((d) => ({
      day: d.day,
      title: d.title,
      altitude: d.altitude || undefined,
    }));
  } else if (packageDoc?.itineraryDays && packageDoc.itineraryDays.length > 0) {
    daySummaries = packageDoc.itineraryDays.map((d, i) => ({
      day: i + 1,
      title: d.title.replace(/^Day\s*\d+[:.\s]*/i, "").trim() || `Trail Day ${i + 1}`,
      altitude: d.altitude || undefined,
    }));
  } else {
    daySummaries = Array.from({ length: durationDays }, (_, i) => {
      const dayNum = i + 1;
      if (dayNum === 1) return { day: 1, title: "Arrival in Kathmandu (1,350m) & Welcome Briefing", altitude: "1,350m" };
      if (dayNum === 2) return { day: 2, title: "Trek Preparation, Permit Clearance & Kathmandu Sightseeing", altitude: "1,350m" };
      if (dayNum === durationDays) return { day: durationDays, title: "Final Departure from Kathmandu Airport", altitude: "1,350m" };
      if (dayNum === durationDays - 1) return { day: dayNum, title: "Return to Kathmandu & Celebratory Farewell Dinner", altitude: "1,350m" };
      return { day: dayNum, title: `Ascent on Trail: Expedition Day ${dayNum} towards ${title}`, altitude: undefined };
    });
  }

  // 7. Accommodation Style
  const rawAccom = extractSectionText(fullText, /Accommodation Style[^\n]*/i, /Food Information/i);
  const accommodation = {
    title: "Accommodation Style",
    summary: rawAccom || `During your trek, accommodation is arranged in family-run Himalayan teahouses and mountain lodges. In Kathmandu, you stay in comfortable 3-star boutique hotels with private bathrooms and daily breakfast included.`,
    details: [
      "Kathmandu: 3-Star boutique hotel (twin-sharing, private bathroom, hot shower, high-speed Wi-Fi, and breakfast included).",
      "Trail Lodges: Authentic mountain teahouses with twin-sharing wooden rooms, clean mattresses, pillows, and warm blankets.",
      "Bathrooms: Combination of attached and shared Western/squat toilets depending on altitude elevation.",
      "Heating & Common Area: Dining halls are heated in the evening with central wood/yak-dung stoves for cozy relaxation.",
      "Utilities: Solar/gas hot showers and electronic charging are available for a nominal lodge fee ($2–$5).",
    ],
  };

  // 8. Food Information
  const rawFood = extractSectionText(fullText, /Food Information[^\n]*/i, /Transportation Details|Transportation/i);
  const food = {
    title: "Food Information",
    summary: rawFood || `Nutritious, high-carbohydrate meals are served throughout the trek to keep your energy high. All meals on the trail (Breakfast, Lunch, and Dinner) are included in your expedition package.`,
    details: [
      "Breakfast: Porridge, muesli, oatmeal, toast with jam/honey, Tibetan bread, eggs (scrambled, boiled, fried), hash browns, hot tea/coffee.",
      "Lunch & Dinner: Authentic Nepali Dal Bhat (steamed rice, lentil soup, seasonal vegetables, curry, pickles — unlimited refills!), fried noodles, momos, pasta, potato dishes, and garlic soup (proven for altitude).",
      "Water Safety: Safe boiled water or mineral purification tablets are used throughout the trek. We encourage reusable water bottles to minimize single-use plastics.",
      "Dietary Preferences: Vegetarian, vegan, gluten-free, and halal dietary needs can easily be accommodated with advance notice.",
    ],
  };

  // 9. Transportation Details
  const rawTransport = extractSectionText(fullText, /Transportation Details[^\n]*/i, /Safety Notes/i);
  const transportation = {
    title: "Transportation Details",
    summary: rawTransport || `All necessary ground and domestic air transfers are arranged end-to-end to ensure seamless transitions between Kathmandu and the trailheads.`,
    details: [
      "Airport Transfers: Private airport pickup and drop-off in Kathmandu via air-conditioned private vehicle.",
      "Trailhead Transport: Scheduled domestic scenic flights (e.g. Kathmandu/Ramechhap to Lukla or Pokhara) or private 4WD off-road jeep transfers as specified in your itinerary.",
      "Luggage Logistics: Heavy duffel bags are transferred safely by dedicated expedition porters (maximum 15kg / 33lbs per guest).",
      "Contingency Planning: In the event of mountain weather delays, our operations team coordinates standby flight slots and helicopter backups.",
    ],
  };

  // 10. Safety Notes
  const rawSafety = extractSectionText(fullText, /Safety Notes[^\n]*/i, /Booking Information/i);
  const safetyNotes = {
    title: "Safety Notes & High Altitude Management",
    summary: rawSafety || `Your safety is our absolute non-negotiable priority. High-altitude trekking requires careful acclimatization, constant physical monitoring, and strict safety protocols.`,
    details: [
      "Medical Equipment: Comprehensive wilderness first-aid kits, pulse oximeters, and standby emergency oxygen cylinders carried on every high-altitude trek.",
      "Daily Health Monitoring: Lead guides check heart rate and blood oxygen saturation twice daily (morning and evening).",
      "Guide Certification: All lead guides are government-licensed, Wilderness First Responder (WFR) trained, and high-altitude emergency certified.",
      "Acclimatization Rule: We follow the classic mountaineering rule: 'Climb high, sleep low', with designated rest and acclimatization days.",
      "Emergency Evacuation: 24/7 direct satellite/cellular communication with our Kathmandu operations base for immediate helicopter rescue dispatch if needed.",
    ],
  };

  // 11. Booking Information
  const isCrossBorder = /\b(bhutan|tibet|india)\b/i.test(`${slug} ${region} ${title}`);
  const depositPct = isCrossBorder ? "30%" : "20%";
  const balanceDeadline = isCrossBorder ? "at least 30 days before departure" : "upon arrival in Kathmandu or in advance";
  const rescheduleRule = isCrossBorder
    ? "30 days' notice is required for rescheduling (subject to a $500 rescheduling fee)."
    : "One complimentary reschedule is permitted at least 20 days prior to departure (your 20% deposit acts as a lifetime credit).";

  const bookingInfo = {
    title: "Booking & Reservation Information",
    summary: `Booking your Himalayan adventure is straightforward, flexible, and completely transparent. A ${depositPct} non-refundable deposit confirms your permits, guides, and logistics.`,
    details: [
      `Deposit: A ${depositPct} non-refundable deposit is required at booking to lock in your dates, permits, and regional logistics.`,
      `Balance Payment: The remaining balance is settled ${balanceDeadline} via Card, Bank Wire (NIMB Bank), or Cash.`,
      `Rescheduling & Flexibility: ${rescheduleRule}`,
      "Passport & Insurance: Valid passport (at least 6 months validity) and travel insurance covering high-altitude trekking and helicopter evacuation up to your maximum elevation are mandatory.",
    ],
  };

  // 12. Inclusions & Exclusions
  const defaultInclusions = [
    "Airport pickup and drop-off in Kathmandu (private vehicle)",
    "2-3 nights accommodation in a 3-star Kathmandu hotel with breakfast",
    "All domestic flights or private road transport according to itinerary",
    "All required national park permits, conservation area fees, and TIMS cards",
    "Licensed English-speaking lead trekking guide (government certified)",
    "Dedicated porter support (2:1 ratio, up to 15-20kg per pair)",
    "Teahouse lodge accommodation throughout the entire trek duration",
    "Three full meals daily on the trail (Breakfast, Lunch, and Dinner)",
    "Comprehensive medical kit, pulse oximeter, and emergency oxygen reserve",
    "Company duffel bag, trail map, and official trek completion certificate",
    "All government taxes, office service fees, and staff insurance",
  ];
  const defaultExclusions = [
    "International flights to and from Kathmandu",
    "Nepal entry tourist visa ($30 for 15 days, $50 for 30 days, $125 for 90 days)",
    "Mandatory travel and medical insurance with high-altitude helicopter rescue coverage",
    "Lunches and dinners in Kathmandu (except welcome and farewell dinners)",
    "Personal expenses (hot showers, device charging, Wi-Fi, laundry, bottled beverages)",
    "Personal trekking gear (down jacket, sleeping bag, hiking poles - can be rented in Kathmandu)",
    "Tipping for guide and porters (recommended $100–$150 total per trekker)",
    "Emergency medical evacuation costs not covered by your travel insurance",
  ];
  const inclusions = packageDoc?.inclusions && packageDoc.inclusions.length > 0 ? packageDoc.inclusions : defaultInclusions;
  const exclusions = packageDoc?.exclusions && packageDoc.exclusions.length > 0 ? packageDoc.exclusions : defaultExclusions;

  const slotPricing = resolveSlotPricing(slug, title, basePrice);

  // 13. Cost & Price Section
  const costAndPrice = {
    costRanges: [
      {
        type: "Budget Tier (Market Benchmark)",
        price: slotPricing.budgetRange || `$${Math.round(slotPricing.anchor2to3Pax * 0.72).toLocaleString()}–$${Math.round(slotPricing.anchor2to3Pax * 0.88).toLocaleString()} USD`,
        desc: "Basic teahouse/ground support benchmark. May exclude domestic flights or full meal plans.",
      },
      {
        type: "Standard Tier (Recommended HST Target)",
        price: slotPricing.standardRange || `$${slotPricing.anchor2to3Pax.toLocaleString()} USD`,
        desc: `2-pax twin-sharing ground package with permits, licensed guide, shared porter (2:1), teahouse/camp full board, and sector transport.${slotPricing.driver ? ` (${slotPricing.driver})` : ""}`,
      },
      {
        type: "Luxury / International Tier",
        price: slotPricing.luxuryRange || `$${Math.round(slotPricing.anchor2to3Pax * 1.85).toLocaleString()}+ USD`,
        desc: "5-star Kathmandu/Pokhara stays, upgraded comfort lodges where available, private transfers, and optional helicopter charters.",
      },
    ],
    budgetBreakdown: [
      { item: "Hot Showers on Trail", cost: "$2 – $5", note: "Charged directly by higher teahouse lodges" },
      { item: "Device Battery Charging", cost: "$2 – $5", note: "Per phone/camera/power bank charge" },
      { item: "Wi-Fi Access Cards", cost: "$3 – $8", note: "AirJaldi / EverestLink pre-paid cards" },
      { item: "Bottled Mineral Water", cost: "$1 – $3", note: "Per liter (boiled water is cheaper & eco-friendly)" },
      { item: "Boiled Drinking Water", cost: "$1 – $2", note: "Per liter thermoflask refill" },
      { item: "Guide & Porter Gratuity", cost: "$100 – $150", note: "Standard customary pooled tip at end of trek" },
    ],
    optionalUpgrades: [
      { item: "Private Single Teahouse Room (subject to availability)", price: "+$120 – $180 total" },
      { item: "Scenic Helicopter Return Flight to Kathmandu", price: "+$950 – $1,400 / seat" },
      { item: "Dedicated 1:1 Personal Porter (exclusive gear carrier)", price: "+$180 – $240 total" },
      { item: "Expedition Down Jacket & Sleeping Bag (-15°C) Rental", price: "+$35 each / trip" },
      { item: "5-Star Kathmandu Hotel Upgrade (Yak & Yeti / Marriott)", price: "+$180 / night" },
      { item: "Emergency Standby Oxygen Cylinder & Mask Reserve", price: "+$75 reserve fee" },
    ],
  };

  // 14. 20 FAQ Items Guarantee
  const faqs: FAQItem[] = [
    {
      q: `1. How difficult is the ${title} and what fitness level is required?`,
      a: `The ${title} is graded as ${difficulty}. Trekkers should have good cardiovascular endurance and be comfortable hiking 5 to 7 hours per day on mountain terrain with a 5kg daypack. We recommend 2-3 months of pre-trip cardio, brisk walking, stairs, or running.`,
    },
    {
      q: `2. What is the maximum altitude reached on this trek?`,
      a: `The highest elevation reached on this journey is ${maxAltitude}. Our daily ascents follow conservative elevation ceilings to ensure safe acclimatization.`,
    },
    {
      q: `3. What are the best months to do the ${title}?`,
      a: `The prime trekking seasons are Spring (March to May) and Autumn (September to November). These months feature the clearest mountain skies, minimal rainfall, and comfortable trail temperatures.`,
    },
    {
      q: `4. Is travel insurance mandatory for this trek?`,
      a: `Yes, comprehensive travel insurance is strictly mandatory. Your policy must explicitly cover emergency high-altitude helicopter rescue and medical evacuation up to 6,000 meters.`,
    },
    {
      q: `5. What is the accommodation like along the route?`,
      a: `You stay in clean, authentic mountain teahouses and lodges run by local Himalayan families. Rooms typically have twin beds, foam mattresses, pillows, and warm blankets. Bring a -15°C sleeping bag for higher altitudes.`,
    },
    {
      q: `6. What food is available in the mountain teahouses?`,
      a: `Lodges serve hearty carbohydrate-rich meals: Nepali Dal Bhat (lentils, rice, vegetable curry with unlimited refills), noodles, fried rice, momos (dumplings), pasta, soups, porridge, eggs, and hot tea/coffee.`,
    },
    {
      q: `7. How is drinking water managed on the trail?`,
      a: `You can purchase boiled drinking water at teahouses or use purification tablets/UV filters with tap water. We strongly discourage single-use plastic water bottles to protect the Himalayan environment.`,
    },
    {
      q: `8. Are hot showers available during the trek?`,
      a: `Yes, most teahouses offer gas or solar-heated showers for a small fee ($2–$5 USD). At altitudes above 4,500m, hot wet wipes are often preferred to avoid catching chills.`,
    },
    {
      q: `9. Can I charge my phone, camera, and power bank?`,
      a: `Yes, dining halls in teahouses provide solar/hydro-powered charging outlets for a small fee ($2–$5 USD). We recommend carrying a 20,000mAh power bank to keep your devices charged.`,
    },
    {
      q: `10. Is Wi-Fi or mobile network available on the trail?`,
      a: `Local cellular data (Ncell / Nepal Telecom) works across lower sections, while high teahouses offer Wi-Fi cards (such as Everest Link or AirJaldi) for purchase ($3–$8 USD). Connectivity can vary with mountain weather.`,
    },
    {
      q: `11. How do your guides manage High Altitude Sickness (AMS)?`,
      a: `Our certified guides monitor each trekker's blood oxygen saturation and pulse twice daily with pulse oximeters. They are trained in recognizing early AMS symptoms and follow the cardinal rule: descend immediately if symptoms persist.`,
    },
    {
      q: `12. What permits are required and how are they arranged?`,
      a: `All national park permits, conservation area entries, and Trekkers' Information Management System (TIMS) cards are arranged in advance and included in your package.`,
    },
    {
      q: `13. Are guides and porters mandatory in Nepal?`,
      a: `Yes, under Nepal Tourism Board regulations, solo trekking without a licensed guide is banned in national parks. Himalayan Sync provides licensed English-speaking guides and insured porters on all trips.`,
    },
    {
      q: `14. How much weight can the porter carry?`,
      a: `Porters carry up to 15–20kg per trekker (usually shared at 1 porter per 2 trekkers). You carry only your light daypack containing water, rain layer, camera, and valuables.`,
    },
    {
      q: `15. What clothes and layers should I pack?`,
      a: `Use a 3-layer system: moisture-wicking merino wool base layer, insulating fleece/down mid-layer, and waterproof/windproof outer shell jacket. Sturdy broken-in trekking boots and wool socks are essential.`,
    },
    {
      q: `16. How much personal cash should I bring on the trek?`,
      a: `We recommend budgeting $25–$35 USD per day in cash (Nepali Rupees) for hot showers, device charging, Wi-Fi, snacks, beverages, and tips. There are no reliable ATMs once you leave major hubs.`,
    },
    {
      q: `17. What happens if a domestic mountain flight is delayed?`,
      a: `Weather delays can occasionally occur for mountain flights (such as Lukla). We monitor weather forecasts closely and build buffer days into itineraries. Standby helicopter upgrades can also be arranged.`,
    },
    {
      q: `18. What is the tipping etiquette for guides and porters?`,
      a: `Tipping is customary in Nepal and represents a heartfelt thank-you for your crew's hard work. A collective tip of $100–$150 USD per trekker is recommended, distributed between your guide and porters at the farewell.`,
    },
    {
      q: `19. Can I customize or extend this trek itinerary?`,
      a: `Yes! We offer 100% custom dates, personalized pacing, private group departures, extra acclimatization days, and helicopter flight return options upon request.`,
    },
    {
      q: `20. How do I confirm my booking with Himalayan Sync Treks?`,
      a: `You can book directly by clicking 'BOOK NOW'. We require a 20-30% deposit to lock in your reservation and permits, with the remainder payable prior to or upon arrival in Kathmandu.`,
    },
  ];

  // If packageDoc has parsed faqs, incorporate them into the 20 items
  if (packageDoc?.faqs && packageDoc.faqs.length > 0) {
    packageDoc.faqs.forEach((item, idx) => {
      if (idx < 20 && item.q && item.a) {
        faqs[idx] = item;
      }
    });
  }

  // 15. Closing Excerpt
  const closingExcerpt = `The ${title} is one of the world's greatest trekking routes. Book your ${durationDays}-day adventure with Himalayan Sync Treks and experience the diversity, culture, and challenge of this legendary Himalaya circuit.`;

  // 16. Recommendations & Similar Treks Comparison Matrix (4 cards)
  const isEverest = /everest|khumbu|gokyo|lobuche/i.test(slug + " " + title);
  const isAnnapurna = /annapurna|mardi|poon|tilicho|thorong/i.test(slug + " " + title);
  const isLangtang = /langtang|helambu|gosaikunda/i.test(slug + " " + title);

  let comparisonCards: ComparisonCardItem[] = [];

  if (isAnnapurna) {
    comparisonCards = [
      {
        badgeType: "Package Duration Difference",
        title: "Short Annapurna Base Camp Trek",
        slug: "annapurna-base-camp",
        days: 10,
        maxAltitude: "4,130 m",
        difficulty: "Moderate",
        startingPrice: 890,
        reason: "Shorter 10-day option reaching the natural amphitheatre of ABC with fewer trekking days.",
        image: getTrekCardImage("Short Annapurna Base Camp Trek", "annapurna-base-camp"),
      },
      {
        badgeType: "Easier Version",
        title: "Ghorepani Poon Hill Trek",
        slug: "poon-hill",
        days: 5,
        maxAltitude: "3,210 m",
        difficulty: "Easy",
        startingPrice: 499,
        reason: "Gentle lower-altitude trail perfect for beginners with panoramic sunrise views of Dhaulagiri.",
        image: getTrekCardImage("Poon Hill Trek", "poon-hill"),
      },
      {
        badgeType: "Harder Version",
        title: "Nar Phu Valley with Annapurna Circuit",
        slug: "nar-phu-valley-trek",
        days: 18,
        maxAltitude: "5,416 m",
        difficulty: "Challenging",
        startingPrice: 1890,
        reason: "Adds rugged restricted medieval Tibetan villages and high remote gorge wilderness.",
        image: getTrekCardImage("Nar Phu Valley Trek With Annapurna Circuit", "nar-phu-valley-trek"),
      },
      {
        badgeType: "Luxury Version",
        title: "Annapurna Luxury Comfort Trail",
        slug: "annapurna-comfort-trail",
        days: 9,
        maxAltitude: "3,190 m",
        difficulty: "Easy to Moderate",
        startingPrice: 2890,
        reason: "Stay in upscale mountain lodges with private en-suite baths, gourmet dining, and private transfers.",
        image: getTrekCardImage("Annapurna Circuit Trek", "annapurna-circuit"),
      },
    ];
  } else if (isEverest) {
    comparisonCards = [
      {
        badgeType: "Package Duration Difference",
        title: "Everest Base Camp Trek with Heli Return",
        slug: "everest-base-camp-trek-with-heli",
        days: 8,
        maxAltitude: "5,364 m",
        difficulty: "Moderate to Challenging",
        startingPrice: 2190,
        reason: "Conquer EBC and fly directly back to Kathmandu in a scenic helicopter, cutting 5 return trail days.",
        image: getTrekCardImage("Everest Base Camp Trek with Heli", "everest-base-camp-trek-with-heli"),
      },
      {
        badgeType: "Easier Version",
        title: "Everest Panorama View Trek",
        slug: "everest-panorama-trek",
        days: 9,
        maxAltitude: "3,860 m",
        difficulty: "Moderate",
        startingPrice: 990,
        reason: "Reach Tengboche Monastery with jaw-dropping Everest views without crossing high 5,000m altitudes.",
        image: getTrekCardImage("Everest Panorama Trek", "everest-panorama-trek"),
      },
      {
        badgeType: "Harder Version",
        title: "Everest Three Passes High Trek",
        slug: "everest-three-passes",
        days: 20,
        maxAltitude: "5,545 m",
        difficulty: "Strenuous",
        startingPrice: 1990,
        reason: "The ultimate Khumbu traverse crossing Kongma La, Cho La, and Renjo La with Gokyo Lakes.",
        image: getTrekCardImage("Everest Three Passes Trek", "everest-three-passes"),
      },
      {
        badgeType: "Luxury Version",
        title: "Everest Luxury Lodge Collection",
        slug: "everest-luxury-lodge",
        days: 12,
        maxAltitude: "4,200 m",
        difficulty: "Moderate",
        startingPrice: 3490,
        reason: "Stay at Yeti Mountain Homes & luxury boutique lodges with heated beds, hot showers, and private guides.",
        image: getTrekCardImage("Everest Base Camp Trek", "everest-base-camp"),
      },
    ];
  } else if (isLangtang) {
    comparisonCards = [
      {
        badgeType: "Package Duration Difference",
        title: "Langtang Valley Short Trek",
        slug: "langtang-valley",
        days: 7,
        maxAltitude: "3,870 m",
        difficulty: "Moderate",
        startingPrice: 690,
        reason: "Fast-track 7-day itinerary directly to Kyanjin Gompa and back for travelers with limited vacation time.",
        image: getTrekCardImage("Langtang Valley Trek", "langtang-valley"),
      },
      {
        badgeType: "Easier Version",
        title: "Tamang Heritage Cultural Trail",
        slug: "tamang-heritage-trail",
        days: 7,
        maxAltitude: "2,600 m",
        difficulty: "Easy",
        startingPrice: 590,
        reason: "Gentle cultural trail through hot springs, village homestays, and lower valley rhododendron forests.",
        image: getTrekCardImage("Langtang Valley Trek", "langtang-valley"),
      },
      {
        badgeType: "Harder Version",
        title: "Langtang Gosaikunda & Helambu Circuit",
        slug: "langtang-gosaikunda-helambu",
        days: 16,
        maxAltitude: "4,610 m",
        difficulty: "Challenging",
        startingPrice: 1390,
        reason: "Crosses Laurebina La pass and holy sacred lakes to loop back through the Helambu Sherpa ridges.",
        image: getTrekCardImage("Langtang Valley Ganja La Pass Trek", "langtang-gosaikunda-helambu"),
      },
      {
        badgeType: "Luxury Version",
        title: "Langtang Scenic Helicopter Tour",
        slug: "langtang-helicopter-tour",
        days: 1,
        maxAltitude: "3,870 m",
        difficulty: "Easy",
        startingPrice: 890,
        reason: "Scenic morning flight landing at Kyanjin Gompa for cheese tasting and majestic Langtang Lirung panoramas.",
        image: getTrekCardImage("Langtang Heli Sightseeing", "langtang-helicopter-tour"),
      },
    ];
  } else {
    comparisonCards = [
      {
        badgeType: "Package Duration Difference",
        title: "Langtang Valley Trek",
        slug: "langtang-valley",
        days: 10,
        maxAltitude: "3,870 m",
        difficulty: "Moderate",
        startingPrice: 899,
        reason: "A 10-day scenic alpine valley trek close to Kathmandu with Tamang culture.",
        image: getTrekCardImage("Langtang Valley Trek", "langtang-valley"),
      },
      {
        badgeType: "Easier Version",
        title: "Ghorepani Poon Hill Trek",
        slug: "poon-hill",
        days: 5,
        maxAltitude: "3,210 m",
        difficulty: "Easy",
        startingPrice: 499,
        reason: "Lower altitude trail with sunrise panoramas over Annapurna and Dhaulagiri.",
        image: getTrekCardImage("Poon Hill Trek", "poon-hill"),
      },
      {
        badgeType: "Harder Version",
        title: "Manaslu Circuit Trek",
        slug: "manaslu-circuit",
        days: 16,
        maxAltitude: "5,160 m",
        difficulty: "Strenuous",
        startingPrice: 1699,
        reason: "Wild restricted-area circuit around the 8th highest peak crossing Larkya La pass.",
        image: getTrekCardImage("Manaslu Circuit Trek", "manaslu-circuit"),
      },
      {
        badgeType: "Luxury Version",
        title: "Everest View Heli Tour & Trek",
        slug: "everest-view-heli-trek",
        days: 5,
        maxAltitude: "3,880 m",
        difficulty: "Easy",
        startingPrice: 2490,
        reason: "Fly to Everest View Hotel with champagne breakfast and scenic flights.",
        image: getTrekCardImage("Everest View Heli Trek", "everest-view-heli-trek"),
      },
    ];
  }

  // 17. Group Tier Pricing Table (from Group-Size Slot Pricing Matrix)
  const groupTiers = [
    { pax: "1 Pax (Solo)", price: `$${slotPricing.solo1Pax.toLocaleString()}`, usdPrice: slotPricing.solo1Pax, minPax: 1 },
    { pax: "2–3 Pax", price: `$${slotPricing.anchor2to3Pax.toLocaleString()}`, usdPrice: slotPricing.anchor2to3Pax, minPax: 2 },
    { pax: "4–9 Pax", price: `$${slotPricing.group4to9Pax.toLocaleString()}`, usdPrice: slotPricing.group4to9Pax, minPax: 4 },
    slotPricing.group10to14Pax === "Custom"
      ? { pax: "10–14 Pax", price: "Custom Inquiry", custom: true, minPax: 10, note: slotPricing.slotNote }
      : { pax: "10–14 Pax", price: `$${slotPricing.group10to14Pax.toLocaleString()}`, usdPrice: slotPricing.group10to14Pax, minPax: 10 },
    { pax: "15+ Pax", price: "Custom Inquiry", custom: true, minPax: 15, note: slotPricing.slotNote },
  ];

  return {
    whyChooseTitle,
    whyChooseText: rawWhyChoose,
    highlights,
    bestSeason,
    whoThisIsFor,
    whoShouldNot,
    daySummaries,
    accommodation,
    food,
    transportation,
    safetyNotes,
    bookingInfo,
    inclusions,
    exclusions,
    costAndPrice,
    faqs,
    closingExcerpt,
    comparisonCards,
    groupTiers,
  };
}
