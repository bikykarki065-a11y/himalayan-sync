// Standardized Photo Asset Resolver across all Trek Pages, Cards, and Strips
// Strictly resolves to local media directory: /himalayan-sync photo/{Trek Title} {1-5}.jpg

const TITLE_NORMALIZATION_MAP: Record<string, string> = {
  "annapurna circuit": "Annapurna Circuit Trek",
  "annapurna circuit trek": "Annapurna Circuit Trek",
  "manaslu circuit": "Manaslu Circuit Trek",
  "manaslu circuit trek": "Manaslu Circuit Trek",
  "everest base camp": "Everest Base Camp Trek",
  "everest base camp trek": "Everest Base Camp Trek",
  "langtang valley": "Langtang Valley Trek",
  "langtang valley trek": "Langtang Valley Trek",
  "upper mustang": "Upper Mustang Trek",
  "upper mustang trek": "Upper Mustang Trek",
  "mardi himal": "Mardi Himal Trek",
  "mardi himal trek": "Mardi Himal Trek",
  "gokyo lakes": "Gokyo Lakes Trek",
  "gokyo lakes trek": "Gokyo Lakes Trek",
  "gokyo lake": "Gokyo Lake Trek",
  "gokyo lake trek": "Gokyo Lake Trek",
  "poon hill": "Poon Hill Trek",
  "poon hill trek": "Poon Hill Trek",
  "ghorepani poon hill": "Ghorepani Poon Hill Trek",
  "ghorepani poon hill trek": "Ghorepani Poon Hill Trek",
  "kanchenjunga": "Kanchenjunga Base Camp",
  "kanchenjunga base camp": "Kanchenjunga Base Camp",
  "kanchenjunga circuit": "Kanchenjunga Circuit Trek",
  "kanchenjunga circuit trek": "Kanchenjunga Circuit Trek",
  "short annapurna base camp": "Short Annapurna Base Camp Trek",
  "short annapurna base camp trek": "Short Annapurna Base Camp Trek",
  "annapurna base camp": "Short Annapurna Base Camp Trek",
  "annapurna base camp trek": "Short Annapurna Base Camp Trek",
  "island peak": "Island Peak Climbing",
  "island peak climbing": "Island Peak Climbing",
  "yala peak": "Yala Peak Climbing",
  "yala peak climbing": "Yala Peak Climbing",
  "ama dablam": "Ama Dablam Expedition",
  "ama dablam expedition": "Ama Dablam Expedition",
  "everest panorama": "Everest Panorama Trek",
  "everest panorama trek": "Everest Panorama Trek",
  "everest three passes": "Everest Three Passes Trek",
  "everest three passes trek": "Everest Three Passes Trek",
  "everest view heli": "Everest View Heli Trek",
  "everest view heli trek": "Everest View Heli Trek",
  "dhaulagiri circuit": "Dhaulagiri Circuit Trek",
  "dhaulagiri circuit trek": "Dhaulagiri Circuit Trek",
  "khopra danda": "Khopra Danda Trek",
  "khopra danda trek": "Khopra Danda Trek",
  "nar phu valley": "Nar Phu Valley Trek With Annapurna Circuit",
  "nar phu valley trek": "Nar Phu Valley Trek With Annapurna Circuit",
  "upper dolpo": "Upper Dolpo Trek",
  "upper dolpo trek": "Upper Dolpo Trek",
  "chitwan safari": "Chitwan Jungle Safari",
  "chitwan jungle safari": "Chitwan Jungle Safari",
  "bardia safari": "Bardiya Jungle Safari",
  "bardia jungle safari": "Bardiya Jungle Safari",
  "bardiya jungle safari": "Bardiya Jungle Safari",
  "druk path": "Druk Path Trek",
  "druk path trek": "Druk Path Trek",
  "laya gasa": "Laya Gasa Trek",
  "laya gasa trek": "Laya Gasa Trek",
};

export function resolveNormalizedTrekTitle(trekTitle: string, slug?: string): string {
  const cleanTitle = (trekTitle || "").trim();
  const lowerTitle = cleanTitle
    .toLowerCase()
    .replace(/\s*[-–—]\s*\d+\s*days?$/i, "")
    .replace(/\s+\d+\s*days?$/i, "")
    .replace(/\s+/g, " ")
    .trim();

  if (TITLE_NORMALIZATION_MAP[lowerTitle]) {
    return TITLE_NORMALIZATION_MAP[lowerTitle];
  }

  if (slug) {
    const cleanSlug = slug.toLowerCase().replace(/-\d+-days?$/i, "").replace(/-/g, " ").trim();
    if (TITLE_NORMALIZATION_MAP[cleanSlug]) {
      return TITLE_NORMALIZATION_MAP[cleanSlug];
    }
  }

  // Base title stripping any trailing duration suffix (e.g., " - 9 Days" or " 13 Days")
  const baseTitle = cleanTitle
    .replace(/\s*[-–—]\s*\d+\s*Days?$/i, "")
    .replace(/\s+\d+\s*Days?$/i, "")
    .trim();

  // If title doesn't end with a category suffix, check if appending " Trek" is a known alias
  const withTrek = (baseTitle + " Trek").toLowerCase();
  if (TITLE_NORMALIZATION_MAP[withTrek]) {
    return TITLE_NORMALIZATION_MAP[withTrek];
  }

  return baseTitle || cleanTitle || "Everest Base Camp Trek";
}

export function getHimalayanSyncPhotos(trekTitle: string, slug?: string): string[] {
  const resolvedTitle = resolveNormalizedTrekTitle(trekTitle, slug);
  return [1, 2, 3, 4, 5].map((num) => `/himalayan-sync photo/${resolvedTitle} ${num}.jpg`);
}

export function getTrekCardImage(trekTitle: string, slug?: string, fallback?: string | null): string {
  const resolvedTitle = resolveNormalizedTrekTitle(trekTitle, slug);
  return `/himalayan-sync photo/${resolvedTitle} 1.jpg`;
}

export default getHimalayanSyncPhotos;
