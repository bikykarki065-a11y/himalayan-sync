import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Company content hooks (affiliations, sustainability, legal docs, awards, fleets).
 *
 * Every hook is defensive: if the table is missing, RLS blocks the read, or the
 * network is offline, the hook resolves to curated fallback content instead of
 * throwing, so the pages never crash or render empty.
 */

const asArray = (v: unknown): string[] =>
  Array.isArray(v) ? (v.filter((x) => typeof x === "string" && x.length > 0) as string[]) : [];

const withTimeout = <T,>(promise: Promise<T>, ms = 6000): Promise<T | null> =>
  Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);

const LOCAL_PREFIX = "hs_company_";

export function getLocalCompanyRows<T>(table: string, fallback: T[]): T[] {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(`${LOCAL_PREFIX}${table}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function saveLocalCompanyRows<T>(table: string, rows: T[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`${LOCAL_PREFIX}${table}`, JSON.stringify(rows));
  } catch {
    // ignore storage quota errors
  }
}

async function safeSelect<T>(table: string, fallback: T[]): Promise<T[]> {
  const localFallback = getLocalCompanyRows<T>(table, fallback);
  try {
    const res = await withTimeout(
      (supabase.from as any)(table).select("*").order("sort_order", { ascending: true }),
    );
    if (!res) return localFallback;
    const { data, error } = res as { data: any[] | null; error: unknown };
    if (error) throw error;
    const rows = (data ?? []) as any[];
    const visible = rows.filter((r) => r?.is_visible !== false);
    if (visible.length) {
      saveLocalCompanyRows(table, visible);
      return visible as T[];
    }
    return localFallback;
  } catch {
    return localFallback;
  }
}


/* ------------------------------------------------------------------ */
/* Affiliations                                                        */
/* ------------------------------------------------------------------ */
export interface Affiliation {
  id: string;
  name: string;
  short_name: string | null;
  logo_url: string | null;
  license_no: string | null;
  description: string | null;
  website_url: string | null;
  sort_order: number;
  is_visible?: boolean;
}

export const FALLBACK_AFFILIATIONS: Affiliation[] = [
  { id: "f-taan", name: "Trekking Agencies' Association of Nepal", short_name: "TAAN", logo_url: null, license_no: "TAAN-M-3187", description: "Active member of Nepal's official trekking body — insured guides, transparent pricing and government-audited safety practices on every departure.", website_url: "https://www.taan.org.np", sort_order: 1 },
  { id: "f-nma", name: "Nepal Mountaineering Association", short_name: "NMA", logo_url: null, license_no: "NMA-A-0912", description: "Licensed to lead permitted expeditions on Nepal's 33 trekking peaks with UIAA-aligned rope-fixing standards and rescue-ready climbing sirdars.", website_url: "https://www.nepalmountaineering.org", sort_order: 2 },
  { id: "f-ntb", name: "Nepal Tourism Board", short_name: "NTB", logo_url: null, license_no: "NTB-2183/078", description: "Government-registered tour operator recognised by the Nepal Tourism Board for inbound trekking and cultural tour operations.", website_url: "https://ntb.gov.np", sort_order: 3 },
  { id: "f-keep", name: "Kathmandu Environmental Education Project", short_name: "KEEP", logo_url: null, license_no: "KEEP-MB-441", description: "Member of KEEP, promoting responsible trekking, porter welfare education and plastic-free trail initiatives across the Himalaya.", website_url: "https://keepnepal.org", sort_order: 4 },
  { id: "f-ippg", name: "International Porter Protection Group", short_name: "IPPG", logo_url: null, license_no: "IPPG-NP-118", description: "We follow IPPG guidelines: fair wages, strict load limits, four-season clothing and full medical evacuation cover for every porter.", website_url: "https://www.ippg.net", sort_order: 5 },
];

export const useAffiliations = () =>
  useQuery({
    queryKey: ["affiliations"],
    queryFn: () => safeSelect<Affiliation>("affiliations", FALLBACK_AFFILIATIONS),
    placeholderData: FALLBACK_AFFILIATIONS,
    staleTime: 60_000,
  });

/* ------------------------------------------------------------------ */
/* Sustainability                                                      */
/* ------------------------------------------------------------------ */
export interface SustainabilityPillar {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  body: string | null;
  icon: string | null;
  images: string[];
  sort_order: number;
  is_visible?: boolean;
}

export const FALLBACK_PILLARS: SustainabilityPillar[] = [
  { id: "f-eco", slug: "eco-friendly-trails", title: "Eco-Friendly Trails", summary: "Low-impact routing, solar lodges and carbon-offset departures.", body: "Every itinerary is routed to spread footfall away from over-trekked corridors. We partner with lodges running solar hot water and micro-hydro power, measure the emissions of each departure, and offset them through verified reforestation projects in Solukhumbu and the Terai.", icon: "leaf", images: [], sort_order: 1 },
  { id: "f-lnt", slug: "leave-no-trace", title: "Leave No Trace Policy", summary: "Everything we carry in comes back out with us.", body: "Our teams follow the seven Leave No Trace principles. All non-biodegradable waste — including batteries and packaging — is carried back to Kathmandu for proper processing. Guides run a trail sweep at every campsite, and clients receive a pre-departure briefing on waste, wildlife and cultural etiquette.", icon: "trash", images: [], sort_order: 2 },
  { id: "f-porter", slug: "porter-welfare", title: "Local Porter Welfare", summary: "IPPG-aligned wages, load limits, insurance and gear.", body: "Porters are the backbone of Himalayan trekking. We enforce IPPG standards: loads capped at 20kg, wages above the government minimum, four-season clothing and boots supplied at company cost, plus full medical and helicopter-evacuation insurance on every trip.", icon: "users", images: [], sort_order: 3 },
  { id: "f-plastic", slug: "plastic-reduction", title: "Plastic Reduction", summary: "30,000+ single-use bottles removed from the trail each season.", body: "We supply every trekker with a reusable bottle and water-purification system, refill at lodge filtration points, and fund community-run refill stations along the Everest and Annapurna trails. Single-use plastic is banned on all our departures.", icon: "droplet", images: [], sort_order: 4 },
];

export const useSustainabilityPillars = () =>
  useQuery({
    queryKey: ["sustainability_pillars"],
    queryFn: async () => {
      const rows = await safeSelect<any>("sustainability_pillars", FALLBACK_PILLARS);
      return rows.map((r) => ({ ...r, images: asArray(r?.images) })) as SustainabilityPillar[];
    },
    placeholderData: FALLBACK_PILLARS,
    staleTime: 60_000,
  });

export interface SustainabilityMetric {
  id: string;
  value: string;
  label: string;
  sort_order: number;
  is_visible?: boolean;
}

export const FALLBACK_METRICS: SustainabilityMetric[] = [
  { id: "m1", value: "100%", label: "Tree Neutral Trails", sort_order: 1 },
  { id: "m2", value: "Travelife", label: "Certified Practices", sort_order: 2 },
  { id: "m3", value: "30,000+", label: "Plastic Bottles Avoided / Season", sort_order: 3 },
  { id: "m4", value: "5%", label: "Of Every Booking Reinvested Locally", sort_order: 4 },
];

export const useSustainabilityMetrics = () =>
  useQuery({
    queryKey: ["sustainability_metrics"],
    queryFn: () => safeSelect<SustainabilityMetric>("sustainability_metrics", FALLBACK_METRICS),
    placeholderData: FALLBACK_METRICS,
    staleTime: 60_000,
  });

/* ------------------------------------------------------------------ */
/* Legal documents                                                     */
/* ------------------------------------------------------------------ */
export interface LegalDocument {
  id: string;
  title: string;
  category: string;
  issued_by: string | null;
  reference_no: string | null;
  issue_year: string | null;
  description: string | null;
  image_url: string | null;
  storage_path: string | null;
  sort_order: number;
  is_visible?: boolean;
}

export const useLegalDocuments = () =>
  useQuery({
    queryKey: ["legal_documents"],
    queryFn: () => safeSelect<LegalDocument>("legal_documents", []),
    placeholderData: [] as LegalDocument[],
    staleTime: 60_000,
  });

/* ------------------------------------------------------------------ */
/* Awards                                                              */
/* ------------------------------------------------------------------ */
export interface AwardItem {
  id: string;
  title: string;
  year: string | null;
  organization: string | null;
  description: string | null;
  badge_image_url: string | null;
  sort_order: number;
  is_visible?: boolean;
}

export const FALLBACK_AWARDS: AwardItem[] = [
  { id: "a1", title: "Travellers' Choice Award", year: "2025", organization: "Tripadvisor", description: "Awarded to operators ranked in the top 10% of listings worldwide based on verified traveller reviews.", badge_image_url: null, sort_order: 1 },
  { id: "a2", title: "Certificate of Excellence", year: "2024", organization: "Tripadvisor", description: "Consistent 5-star guest ratings across trekking and peak-climbing departures.", badge_image_url: null, sort_order: 2 },
  { id: "a3", title: "Sustainable Tourism Recognition", year: "2024", organization: "Nepal Tourism Board", description: "Recognised for plastic-free trail operations and community reinvestment in the Khumbu region.", badge_image_url: null, sort_order: 3 },
  { id: "a4", title: "Best Trekking Operator — Emerging", year: "2023", organization: "Trekking Agencies' Association of Nepal (TAAN)", description: "National recognition for guide training standards and porter welfare compliance.", badge_image_url: null, sort_order: 4 },
  { id: "a5", title: "Porter Welfare Commendation", year: "2022", organization: "International Porter Protection Group", description: "Commended for exceeding IPPG load, insurance and equipment standards.", badge_image_url: null, sort_order: 5 },
];

export const useAwards = () =>
  useQuery({
    queryKey: ["awards"],
    queryFn: () => safeSelect<AwardItem>("awards", FALLBACK_AWARDS),
    placeholderData: FALLBACK_AWARDS,
    staleTime: 60_000,
  });

/* ------------------------------------------------------------------ */
/* Fleets                                                              */
/* ------------------------------------------------------------------ */
export interface FleetVehicle {
  id: string;
  name: string;
  category: string; // 'ground' | 'aerial'
  description: string | null;
  capacity: string | null;
  luggage_allowance: string | null;
  climate_control: string | null;
  safety_equipment: string | null;
  images: string[];
  sort_order: number;
  is_visible?: boolean;
}

export const FALLBACK_FLEETS: FleetVehicle[] = [
  { id: "v1", name: "4WD Land Cruiser Jeep", category: "ground", description: "Rugged high-clearance jeeps for rough mountain roads to Jiri, Salleri, Simikot and the Upper Mustang trailheads.", capacity: "4–6 passengers", luggage_allowance: "2 duffels + 1 daypack per person", climate_control: "Air conditioning & heating", safety_equipment: "First-aid kit, fire extinguisher, snow chains, recovery gear", images: [], sort_order: 1 },
  { id: "v2", name: "Tourist Bus (Deluxe)", category: "ground", description: "Comfortable long-haul coaches for group transfers between Kathmandu, Pokhara and Chitwan.", capacity: "25–35 passengers", luggage_allowance: "20kg checked + cabin bag", climate_control: "Full climate control", safety_equipment: "Seat belts, GPS tracking, first-aid kit, certified driver", images: [], sort_order: 2 },
  { id: "v3", name: "Private Car (Sedan / Hiace)", category: "ground", description: "Airport pickups, city tours and hotel transfers with English-speaking drivers.", capacity: "2–9 passengers", luggage_allowance: "1 large + 1 cabin bag per person", climate_control: "Air conditioning", safety_equipment: "Seat belts, first-aid kit, 24/7 dispatch support", images: [], sort_order: 3 },
  { id: "v4", name: "Helicopter — AS350 B3e", category: "aerial", description: "High-altitude charter for Everest Base Camp landings, scenic flights and emergency evacuation.", capacity: "5 passengers", luggage_allowance: "10kg per passenger", climate_control: "Cabin heating", safety_equipment: "Oxygen on board, satellite comms, certified rescue pilot", images: [], sort_order: 4 },
  { id: "v5", name: "Helicopter — Bell 407", category: "aerial", description: "Twin-comfort charter for private Himalayan flightseeing and remote lodge transfers.", capacity: "6 passengers", luggage_allowance: "10kg per passenger", climate_control: "Cabin heating & ventilation", safety_equipment: "Oxygen, emergency locator transmitter, rescue-trained crew", images: [], sort_order: 5 },
];

export const useFleets = () =>
  useQuery({
    queryKey: ["fleets"],
    queryFn: async () => {
      const rows = await safeSelect<any>("fleets", FALLBACK_FLEETS);
      return rows.map((r) => ({ ...r, images: asArray(r?.images) })) as FleetVehicle[];
    },
    placeholderData: FALLBACK_FLEETS,
    staleTime: 60_000,
  });

export const COMPANY_MEDIA_BUCKET = "company-media";
