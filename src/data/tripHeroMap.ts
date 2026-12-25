// Maps trip slugs to a local hero image asset. Used as a fallback when no
// per-trip override (localStorage `trip_hero_<slug>`) or DB-backed
// `heroImage` is present. Mirrors the matrix used in TrekDetail.tsx so
// /treks/:slug always renders a real photo at the top of the viewport.

import trekEverest from "@/assets/trek-everest.jpg";
import trekAnnapurna from "@/assets/trek-annapurna.jpg";
import trekLangtang from "@/assets/trek-langtang.jpg";
import trekManaslu from "@/assets/trek-manaslu.jpg";
import trekMustang from "@/assets/trek-mustang.jpg";
import trekMardi from "@/assets/trek-mardi.jpg";
import trekGokyo from "@/assets/trek-gokyo.jpg";
import trekAbc from "@/assets/trek-abc.jpg";
import trekPoonhill from "@/assets/trek-poonhill.jpg";
import trekKanchenjunga from "@/assets/trek-kanchenjunga.jpg";
import trekLuxuryEverest from "@/assets/trek-luxury-everest.jpg";
import trekLuxuryAnnapurna from "@/assets/trek-luxury-annapurna.jpg";
import trekIslandPeak from "@/assets/trek-island-peak.jpg";
import trekMeraPeak from "@/assets/trek-mera-peak.jpg";
import trekLobuche from "@/assets/trek-lobuche.jpg";
import trekDolpo from "@/assets/trek-dolpo.jpg";
import trekMakalu from "@/assets/trek-makalu.jpg";
import trekNarphu from "@/assets/trek-narphu.jpg";
import trekRolwaling from "@/assets/trek-rolwaling.jpg";
import trekLumbini from "@/assets/trek-lumbini.jpg";
import trekBhaktapur from "@/assets/trek-bhaktapur.jpg";
import trekMonastery from "@/assets/trek-monastery.jpg";
import heroFallback from "@/assets/trek-ebc-hero.jpg";

export const TRIP_HERO_KEY_PREFIX = "trip_hero_";

const map: Record<string, string> = {
  // Everest / Khumbu
  "everest-base-camp-trek": trekEverest,
  "everest-view-heli-trek": trekEverest,
  "everest-panorama-trek": trekEverest,
  "everest-base-camp-trek-with-helicopter-return": trekEverest,
  "everest-base-camp-trek-without-lukla-flight": trekEverest,
  "everest-base-camp-with-island-peak": trekIslandPeak,
  "everest-three-passes-trek": trekEverest,
  "classical-everest-base-camp-trek": trekEverest,
  "everest-high-passes-and-island-peak": trekIslandPeak,
  "gokyo-lake-trek": trekGokyo,
  "gokyo-renjo-la-pass-trek": trekGokyo,
  "gokyo-to-everest-base-camp-trek": trekGokyo,
  "gokyo-to-everest-base-camp-trek-with-heli-return": trekGokyo,
  // Annapurna
  "annapurna-circuit-trek": trekAnnapurna,
  "annapurna-circuit-with-tilicho-lake-trek": trekAnnapurna,
  "annapurna-base-camp-trek": trekAbc,
  "short-annapurna-base-camp-trek": trekAbc,
  "ghorepani-poon-hill-trek": trekPoonhill,
  "mardi-himal-trek": trekMardi,
  "khopra-danda-trek": trekMardi,
  "nar-phu-valley-trek-with-annapurna-circuit": trekNarphu,
  "himalayan-highlights": trekAnnapurna,
  // Langtang
  "langtang-valley-trek": trekLangtang,
  "langtang-valley-ganja-la-pass-trek": trekLangtang,
  "langtang-helambu-trek": trekLangtang,
  "tamang-heritage-trail": trekLangtang,
  // Manaslu / Tsum / Mustang / Dolpo
  "manaslu-circuit-trek": trekManaslu,
  "tsum-valley-trek": trekManaslu,
  "manaslu-tsum-valley-trek": trekManaslu,
  "upper-mustang-trek": trekMustang,
  "upper-mustang-trek-drive-trek": trekMustang,
  "upper-mustang-trek-drive-and-trek-16-days": trekMustang,
  "upper-mustang-trek-14-days": trekMustang,
  "upper-dolpo-trek": trekDolpo,
  "dhaulagiri-circuit-trek": trekMakalu,
  "kanchenjunga-base-camp-trek": trekKanchenjunga,
  "shivapuri-chisapani-trek": trekMonastery,
  // Climbing
  "island-peak-climbing": trekIslandPeak,
  "mera-peak-climbing": trekMeraPeak,
  "lobuche-east-climbing": trekLobuche,
  // Luxury
  "luxury-everest-base-camp": trekLuxuryEverest,
  "luxury-annapurna-view": trekLuxuryAnnapurna,
  // Day trips
  "kathmandu-valley-day-tour": trekBhaktapur,
  "nagarkot-hiking": trekMonastery,
  "lumbini-peace-tour": trekLumbini,
  // Rolwaling
  "rolwaling-valley": trekRolwaling,
};

export const heroForTrip = (slug: string, dbHero?: string): string => {
  if (typeof window !== "undefined") {
    try {
      const override = localStorage.getItem(`${TRIP_HERO_KEY_PREFIX}${slug}`);
      if (override) {
        const parsed = JSON.parse(override);
        if (parsed?.url) return parsed.url as string;
      }
    } catch { /* noop */ }
  }
  if (dbHero && dbHero.trim().length > 0) return dbHero;
  
  const norm = (slug || "").toLowerCase();
  if (map[norm]) return map[norm];

  // Keyword fallbacks
  if (norm.includes("mustang")) return trekMustang;
  if (norm.includes("everest") || norm.includes("ebc")) return trekEverest;
  if (norm.includes("annapurna") || norm.includes("abc")) return trekAnnapurna;
  if (norm.includes("langtang")) return trekLangtang;
  if (norm.includes("manaslu")) return trekManaslu;
  if (norm.includes("mardi")) return trekMardi;
  if (norm.includes("gokyo")) return trekGokyo;
  if (norm.includes("poon")) return trekPoonhill;
  if (norm.includes("kanchenjunga")) return trekKanchenjunga;
  if (norm.includes("island")) return trekIslandPeak;
  if (norm.includes("mera")) return trekMeraPeak;
  if (norm.includes("lobuche")) return trekLobuche;
  if (norm.includes("dolpo") || norm.includes("dolpa")) return trekDolpo;

  return heroFallback;
};

export const isVideoUrl = (url: string): boolean =>
  /\.(mp4|webm|mov)(\?|$)/i.test(url);
