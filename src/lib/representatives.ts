export interface Representative {
  id: string;
  name: string;
  role: string;
  whatsapp_number: string;
  status: "Active / On Duty" | "Active" | "On Duty" | "Inactive" | "On Leave / Sabbatical (Dubai)" | string;
  is_active: boolean;
  photo_url?: string | null;
  region?: string | null;
  sort_order: number;
}

export const defaultFamilyReps: Representative[] = [
  {
    id: "rep-shankar",
    name: "Shankar Karki",
    role: "Expeditions Lead",
    whatsapp_number: "+977 9808775138",
    status: "Active / On Duty",
    is_active: true,
    photo_url: "/himalayan-sync-photo/guide-pasang.jpg",
    region: "Nepal Expeditions",
    sort_order: 1,
  },
  {
    id: "rep-anish",
    name: "Anish Karki",
    role: "Expeditions Lead",
    whatsapp_number: "+977 9746885362",
    status: "Active / On Duty",
    is_active: true,
    photo_url: "/himalayan-sync-photo/founder.jpg",
    region: "Nepal & Tibet",
    sort_order: 2,
  },
  {
    id: "rep-kiran",
    name: "Kiran Karki",
    role: "Technical Support, Bookings, Custom Itineraries & Inquiries",
    whatsapp_number: "+977 9746883075",
    status: "Active / On Duty",
    is_active: true,
    photo_url: "/himalayan-sync-photo/founder.jpg",
    region: "Customer Support & Booking",
    sort_order: 3,
  },
  {
    id: "rep-unish",
    name: "Unish Karki",
    role: "Senior Alpine",
    whatsapp_number: "+977 9847211887",
    status: "On Leave / Sabbatical (Dubai)",
    is_active: false,
    photo_url: "/himalayan-sync-photo/guide-pasang.jpg",
    region: "Alpine Specialist",
    sort_order: 4,
  },
];

const STORAGE_KEY = "hs_family_representatives";

export const loadRepresentatives = (): Representative[] => {
  if (typeof window === "undefined") return defaultFamilyReps;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return defaultFamilyReps;
};

export const saveRepresentatives = (reps: Representative[]) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reps));
  } catch {}
};
