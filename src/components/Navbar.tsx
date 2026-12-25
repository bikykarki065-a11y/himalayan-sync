import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, ChevronDown, ChevronRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import CustomizeTripModal from "@/components/CustomizeTripModal";
import BrochureModal from "@/components/BrochureModal";
import logoImg from "@/assets/logo.jpg";

type LinkItem = { label: string; href: string; target?: string; rel?: string };
type SubGroup = { subheading: string; items: LinkItem[] };
type Column = { heading: string; items?: LinkItem[]; groups?: SubGroup[] };
type Category = { name: string; badge?: string; items: LinkItem[] };
type NavItem = {
  label: string;
  href: string;
  columns?: Column[];
  categories?: Category[];
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const PARTNER_WHATSAPP =
  "https://wa.me/9779808775138?text=Namaste!%20I%20am%20interested%20in%20partnering%20with%20Himalayan%20Sync.";

/** Renders an external anchor for absolute URLs or target="_blank", otherwise a router Link. */
const SmartLink = ({
  to,
  children,
  target,
  rel,
  ...rest
}: { to: string; children: React.ReactNode; target?: string; rel?: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
  const isExternal = /^https?:\/\//.test(to) || target === "_blank";
  if (isExternal) {
    return (
      <a href={to} target={target || "_blank"} rel={rel || "noopener noreferrer"} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to} target={target} rel={rel} {...rest}>
      {children}
    </Link>
  );
};

const trek = (item: string | LinkItem): LinkItem =>
  typeof item === "string" ? { label: item, href: `/treks/${slugify(item)}` } : item;

const company = (label: string, slug?: string): LinkItem => ({ label, href: `/company/${slug ?? slugify(label)}` });

// Dedupe by href, preserving first occurrence
const dedupe = (items: LinkItem[]): LinkItem[] => {
  const seen = new Set<string>();
  return items.filter((i) => (seen.has(i.href) ? false : (seen.add(i.href), true)));
};

const nepalCategories: Category[] = [
  {
    name: "Trekking in Nepal",
    items: [
      "Everest View Heli Trek – 8 Days",
      "Everest Panorama Trek – 9 Days",
      "Everest Base Camp Trek with Helicopter Return – 12 Days",
      "Everest Base Camp Trek – 14 Days",
      "Gokyo Lake Trek – 13 Days",
      "Gokyo and Renjo La Pass Trek – 14 Days",
      "Gokyo to Everest Base Camp Trek – 17 Days",
      "Gokyo to Everest Base Camp Trek with Heli Return – 15 Days",
      "Everest Base Camp Trek without Lukla Flight – 17 Days",
      "Everest Base Camp with Island Peak – 19 Days",
      "Everest Three Passes Trek – 20 Days",
      "Everest High Passes and Island Peak – 23 Days",
      "Langtang Valley Trek – 10 Days",
      "Langtang Valley Ganja La Pass Trek – 14 Days",
      "Langtang Helambu Trek – 17 Days",
      { label: "Ghorepani Poon Hill Trek – 5 Days", href: "/nepal/treks/ghorepani-poon-hill-trek-5-days" },
      { label: "Mardi Himal Trek – 7 Days", href: "/nepal/treks/mardi-himal-trek-7-days" },
      "Khopra Danda Trek – 11 Days",
      "Annapurna Base Camp Trek – 13 Days",
      "Short Annapurna Base Camp Trek – 10 Days",
      { label: "Annapurna Base Camp North Trek", href: "/treks/abc-north" },
      "Annapurna Circuit Trek – 16 Days",
      "Annapurna Circuit with Tilicho Lake Trek – 17 Days",
      "Nar Phu Valley Trek with Annapurna Circuit – 17 Days",
      "Manaslu Circuit Trek – 15 Days",
      "Tsum Valley Trek – 16 Days",
      { label: "Manaslu Tsum Valley Trek – 19 Days", href: "/nepal/treks/manaslu-tsum-valley-trek-19-days" },
      { label: "Tashi Lapcha Pass Trek", href: "/treks/tashi-lapcha-pass-trek" },
      { label: "Makalu Base Camp Trek – 18 Days", href: "/treks/makalu-base-camp-trek-18-days" },
      { label: "Kanchenjunga Base Camp Trek", href: "/treks/kanchenjunga-base-camp-trek" },
      "Upper Mustang Trek (Drive & Trek) – 16 Days",
      "Dhaulagiri Circuit Trek – 20 Days",
      "Upper Dolpo Trek – 25 Days",
      "Shivapuri-Chisapani Trek – 4 Days",
    ].map(trek),
  },
  {
    name: "Climbing and Expedition",
    items: [
      "Yala Peak Climbing – 13 Days",
      "Island Peak Climbing – 15 Days",
      "Mera Peak Climbing – 19 Days",
      "Everest Base Camp and Lobuche East – 18 Days",
      "Tent Peak Climbing with Annapurna Base Camp – 18 Days",
      "Pisang Peak and Thorung La Pass – 21 Days",
      "Chulu West Peak Climbing – 18 Days",
      "Chulu East Peak Climbing – 17 Days",
      "Kyajo Ri Peak Climbing – 17 Days",
      "Pachermo Peak Climbing – 18 Days",
      "Ama Dablam Expedition – 29 Days",
    ].map(trek),
  },
  {
    name: "Luxury Treks",
    items: [
      "Luxury Everest Base Camp",
      "Luxury Annapurna View",
      "Luxury Gokyo & Renjo La Pass Trek",
      "Luxury Upper Dolpo Trek",
      "Luxury Annapurna Circuit with Tilicho Lake Trek",
      "Luxury Annapurna Circuit Trek",
    ].map(trek),
  },
  {
    name: "Cultural Tour and Sightseeing",
    items: [
      "Kathmandu Heritage Tour – 2 Days",
      "Glimpses of Kathmandu & Nagarkot – 5 Days",
      "Kathmandu and Pokhara Unveiled – 5 Days",
      "Discover Kathmandu – 5 Days",
      "Lumbini Heritage Tour – 3 Days",
      "Bandipur & Tansen Cultural Tour – 4 Days",
      "Janakpur Religious & Cultural Tour – 3 Days",
      "Glimpse of Nepal – 8 Days",
      "Nepal Heritage Tour – 10 Days",
      "Nepal Adventure Tour – 11 Days",
      "Nepal Multi Sports Adventure – 11 Days",
      "Nepal Vista – 10 Days",
      "Nepal Highlights – 14 Days",
      "Experience Nepal – 15 Days",
      "Upper Mustang Tiji Festival Tour 2027 – 14 Days",
    ].map(trek),
  },
  {
    name: "Cycling and Mountain Biking",
    items: [
      "One Day Biking Trip – Kathmandu – 1 Day",
      "Annapurna Circuit Biking – 14 Days",
      "Upper Mustang Biking – 16 Days",
      "Kathmandu Valley Rim Biking – 8 Days",
    ].map(trek),
  },
  {
    name: "Luxury Tours",
    items: [
      "Kathmandu Luxury Tour – 3 Days",
      "Kathmandu and Pokhara Luxury Tour – 5 Days",
      "Nepal Multi Sport Luxury Adventure – 11 Days",
      "Best of Nepal – 14 Days",
    ].map(trek),
  },
  {
    name: "Day Trips",
    items: [
      "Day Tour to UNESCO Heritage Sites – 1 Day",
      "Kathmandu Uncovered with Nagarkot – 1 Day",
      "Scenic Mountain Flight (Everest Flight) – 1 Day",
      "Everest Base Camp Helicopter Tour – 1 Day",
      "One Day Biking Trip – Kathmandu – 1 Day",
      "Pokhara and Annapurna Heli Sightseeing – 1 Day",
      "Jamacho Day Hike-One day hiking trip – 1 Day",
      "Ultra Light Flight – 1 Day",
      "Everest Base Camp Heli Tour with Gokyo Extension – 1 Day",
      "Paragliding in Nepal (Pokhara) – 1 Day",
      "Langtang Heli Sightseeing – 1 Day",
      "Trishuli River Rafting – 1 Day",
      "Bungee Jumping & Canyon Swing (Kushma / The Last Resort) – 1 Day",
      "Zip-lining (Pokhara / Dhulikhel) – 1 Day",
      "Pokhara Valley Mountain Biking – 1 Day",
    ].map(trek),
  },
  {
    name: "Multi Country Tours",
    items: [
      "Nepal and Tibet – 15 Days",
      "Nepal and Bhutan – 15 Days",
      "Nepal, Tibet and Bhutan – 20 Days",
    ].map(trek),
  },
  {
    name: "Voluntourism Trips",
    items: [
      "Arupokhari School Volunteer Program – 14 Days",
      "Rebuild Home Volunteer Program – 9 Days",
      "Himalayan Community School Teaching & Youth Mentorship – 14 Days",
      "Rural Health & Sanitation Trust Support Program – 10 Days",
      "Women's Empowerment & Micro-Enterprise Trust Initiative – 12 Days",
      "Monastery English & Eco-Education Volunteer Program – 14 Days",
      "Sustainable Village Water & Trail Conservation Project – 10 Days",
    ].map(trek),
  },
  {
    name: "Extend Your Trip",
    items: [
      "Bardiya Jungle Safari – 4 Days",
      "Chitwan Jungle Safari – 3 Days",
      "One Day Biking Trip – Kathmandu – 1 Day",
      "Trishuli River Rafting – 1 Day",
      "Paragliding in Nepal (Pokhara) – 1 Day",
      "Ultra Light Flight – 1 Day",
      "Scenic Mountain Flight (Everest Flight) – 1 Day",
      "Day Tour to UNESCO Heritage Sites – 1 Day",
    ].map(trek),
  },
  {
    name: "Rafting",
    items: [
      "Trishuli River Rafting – 2 Days",
      "Bhote Koshi River Rafting – 2 Days",
      "Seti River Rafting – 2 Days",
      "Kali Gandaki Rafting – 3 Days",
      "Marsyangdi River Rafting – 5 Days",
      "Sun Koshi River Rafting – 9 Days",
      "Karnali River Rafting – 10 Days",
      "Tamur River Rafting – 11 Days",
    ].map(trek),
  },
].map((c) => ({ name: c.name, items: dedupe(c.items) }));

const bhutanCategories: Category[] = [
  {
    name: "Cultural Tour and Sightseeing",
    items: [
      "Bhutan Vistas Tour – 5 Days",
      "Bhutan Cultural Tour – 10 Days",
      "Hidden Valley – 11 Days",
      "Bhutan Multi Sports Tour – 11 Days",
    ].map(trek),
  },
  {
    name: "Trekking in Bhutan",
    items: [
      "Druk Path Trek – 8 Days",
      "Jumolhari Trek – 12 Days",
      "Laya Gasa Trek – 18 Days",
    ].map(trek),
  },
  {
    name: "Festival Tours",
    items: [
      "Paro Tshechu Festival – 8 Days",
      "Punakha Tshechu – 9 Days",
      "Trongsa Lhuntse Tshechu – 11 Days",
      "Bumthang Tangbi – 11 Days",
      "Bhutan Ura Yakchoe – 12 Days",
      "Tamshingphala Choepa – 12 Days",
      "Mongar and Trashigang – 16 Days",
    ].map(trek),
  },
  {
    name: "Cycling and Mountain Biking",
    items: ["Bhutan Biking – 8 Days"].map(trek),
  },
  {
    name: "Motorcycling",
    items: ["Bhutan Motorcycle Tour – 12 Days"].map(trek),
  },
  {
    name: "Multi Country Tours",
    items: [
      "Nepal and Bhutan – 15 Days",
      "Nepal, Tibet and Bhutan – 20 Days",
    ].map(trek),
  },
].map((c) => ({ name: c.name, items: dedupe(c.items) }));

const tibetCategories: Category[] = [
  {
    name: "Cultural Tour and Sightseeing",
    badge: "🟧",
    items: [
      { label: "Lhasa Tour from Kathmandu – 10 Days", href: "/tibet/tours/lhasa-tour-from-kathmandu-10-days" },
      { label: "Lhasa Overland Tour from Kathmandu – 8 Days", href: "/tibet/tours/lhasa-overland-tour-from-kathmandu-8-days" },
      { label: "Kathmandu to Lhasa Overland Tour – 7 Days", href: "/tibet/tours/kathmandu-to-lhasa-overland-tour-7-days" },
      { label: "Tibet Tour with Everest Base Camp – 8 Days", href: "/tibet/tours/tibet-tour-with-everest-base-camp-8-days" },
      { label: "Kailash Mansarovar Yatra – 16 Days", href: "/tibet/tours/kailash-mansarovar-yatra-16-days" },
    ],
  },
  {
    name: "Trekking in Tibet",
    badge: "🟧",
    items: [
      { label: "Tibet Advance Everest Base Camp Trek – 15 Days", href: "/tibet/treks/tibet-advance-everest-base-camp-trek-15-days" },
      { label: "Ganden to Samye Trekking – 12 Days", href: "/tibet/treks/ganden-to-samye-trekking-12-days" },
      { label: "Mount Kailash Kora Trek – 14 Days", href: "/tibet/treks/mount-kailash-kora-trek-14-days" },
    ],
  },
  {
    name: "Cycling and Mountain Biking",
    badge: "🟧",
    items: [
      { label: "Everest Base Camp Biking Tour – 20 Days", href: "/tibet/biking/everest-base-camp-biking-tour-20-days" },
      { label: "Lhasa to Kathmandu Mountain Bike Tour – 15 Days", href: "/tibet/biking/lhasa-to-kathmandu-mountain-bike-tour-15-days" },
    ],
  },
  {
    name: "Multi Country Tours",
    badge: "🟧",
    items: [
      { label: "Nepal and Tibet Tour – 15 Days", href: "/multi-country/nepal-and-tibet-tour-15-days" },
      { label: "Nepal, Tibet and Bhutan Tour – 20 Days", href: "/multi-country/nepal-tibet-and-bhutan-tour-20-days" },
      { label: "Ultimate Himalayan Journey (Nepal, Tibet, Bhutan & India) – 25 Days", href: "/multi-country/ultimate-himalayan-journey-25-days" },
    ],
  },
];

const indiaCategories: Category[] = [
  {
    name: "Trekking in India",
    badge: "🏔️",
    items: [
      { label: "Markha Valley Trek – 9 Days", href: "/india/treks/markha-valley-trek-9-days" },
      { label: "Roopkund Trek – 8 Days", href: "/india/treks/roopkund-trek-8-days" },
      { label: "Sandakphu Trek – 7 Days", href: "/india/treks/sandakphu-trek-7-days" },
      { label: "Sikkim Goecha La Trek – 11 Days", href: "/india/treks/sikkim-goecha-la-trek-11-days" },
      { label: "Kashmir Great Lakes Trek – 8 Days", href: "/india/treks/kashmir-great-lakes-trek-8-days" },
      { label: "Pin Parvati Pass Trek – 12 Days", href: "/india/treks/pin-parvati-pass-trek-12-days" },
    ],
  },
  {
    name: "Climbing and Expedition (Peak Climbing)",
    badge: "🧗",
    items: [
      { label: "Stok Kangri Climb – 12 Days (Subject to permission rules)", href: "/india/expeditions/stok-kangri-climb-12-days" },
      { label: "Friendship Peak Climbing – 8 Days", href: "/india/expeditions/friendship-peak-climbing-8-days" },
      { label: "Mount Nun Expedition (7,135m) – 20 Days", href: "/india/expeditions/mount-nun-expedition-20-days" },
      { label: "Kang Yatse II Peak Climbing – 11 Days", href: "/india/expeditions/kang-yatse-2-peak-climbing-11-days" },
      { label: "Mount Satopanth Expedition (7,075m) – 22 Days", href: "/india/expeditions/mount-satopanth-expedition-22-days" },
    ],
  },
  {
    name: "Cultural Tour and Sightseeing",
    badge: "🏛️",
    items: [
      { label: "Golden Triangle Tour (Delhi, Agra, Jaipur) – 6 Days", href: "/india/tours/golden-triangle-tour-6-days" },
      { label: "Royal Rajasthan Cultural Heritage Tour – 10 Days", href: "/india/tours/royal-rajasthan-cultural-heritage-tour-10-days" },
      { label: "Varanasi Spiritual & Ganges Tour – 5 Days", href: "/india/tours/varanasi-spiritual-ganges-tour-5-days" },
      { label: "Kerala Backwaters & Culture Tour – 7 Days", href: "/india/tours/kerala-backwaters-culture-tour-7-days" },
      { label: "Ladakh Cultural & Monasteries Tour – 6 Days", href: "/india/tours/ladakh-cultural-monasteries-tour-6-days" },
    ],
  },
  {
    name: "Luxury Tours",
    badge: "👑",
    items: [
      { label: "Luxury Rajasthan Palace Tour – 8 Days", href: "/india/luxury/luxury-rajasthan-palace-tour-8-days" },
      { label: "Himalayan Luxury Wellness & Spa Retreat (Ananda) – 6 Days", href: "/india/luxury/himalayan-luxury-wellness-spa-retreat-6-days" },
      { label: "Luxury Houseboat & Wildlife Tour (Kerala) – 7 Days", href: "/india/luxury/luxury-houseboat-wildlife-tour-kerala-7-days" },
    ],
  },
  {
    name: "Day Trips",
    badge: "☀️",
    items: [
      { label: "Taj Mahal & Agra Fort Day Trip (From Delhi) – 1 Day", href: "/india/day-trips/taj-mahal-agra-fort-day-trip-1-day" },
      { label: "Old and New Delhi Private City Tour – 1 Day", href: "/india/day-trips/old-new-delhi-private-city-tour-1-day" },
      { label: "Jaipur Instagrammable Forts Tour – 1 Day", href: "/india/day-trips/jaipur-instagrammable-forts-tour-1-day" },
    ],
  },
  {
    name: "Multi Country Tours (Specialty)",
    badge: "🌏",
    items: [
      { label: "Nepal, Tibet & Bhutan Wonders – 15 Days", href: "/multi-country/nepal-tibet-bhutan-wonders-15-days" },
      { label: "Sacred Himalayan Journey (Nepal & India) – 12 Days", href: "/multi-country/sacred-himalayan-journey-nepal-india-12-days" },
      { label: "Buddhist Circuit Mega Tour (Nepal & India) – 14 Days", href: "/multi-country/buddhist-circuit-mega-tour-nepal-india-14-days" },
    ],
  },
];

const navLinks: NavItem[] = [
  {
    label: "Nepal",
    href: "/treks",
    categories: nepalCategories,
  },
  {
    label: "Bhutan",
    href: "/treks/bhutan-vistas-tour-5-days",
    categories: bhutanCategories,
  },
  {
    label: "Tibet",
    href: "/tibet",
    categories: tibetCategories,
  },
  {
    label: "India",
    href: "/india",
    categories: indiaCategories,
  },
  {
    label: "Company",
    href: "/about",
    columns: [
      {
        heading: "About Himalayan Sync",
        items: [
          { label: "About Us", href: "/about" },
          { label: "Meet Our Team", href: "/about#team" },
          { label: "Meet our Founder", href: "/about#founder" },
          { label: "Why Choose Us", href: "/#why-choose-us" },
          { label: "Blog", href: "/blog" },
          { label: "Sign Up for Newsletter", href: "/#newsletter" },
          { label: "Request A Brochure", href: "#brochure" },
          { label: "Customer Reviews", href: "/#testimonials" },
          { label: "Video Reviews", href: "/company/video-reviews" },
          { label: "Our Affiliations", href: "/affiliations" },
          { label: "Our Impact & CSR", href: "/our-impact" },
          { label: "Legal Documents & Certificates", href: "/legal-documents" },
          { label: "Terms & Conditions", href: "/terms-and-conditions" },
          { label: "Privacy Policy", href: "/privacy-policy" },
          { label: "Liability Waiver", href: "/liability-waiver" },
          { label: "Awards & Achievements", href: "/awards" },
          { label: "Our Fleets", href: "/fleets" },
          { label: "Partner with Himalayan Sync", href: PARTNER_WHATSAPP },
          { label: "Sustainability & Responsible Tourism", href: "/sustainability" },
          { label: "Contact Us", href: "/contact" },
        ],
      },
    ],
  },
];

const WHATSAPP_NUMBER = "9779808775138";
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi! I'm interested in booking a trek with Himalayan Sync.",
)}`;

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Record<string, number>>({});
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [mobileSubExpanded, setMobileSubExpanded] = useState<string | null>(null);
  const location = useLocation();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openDropdown = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveDropdown(label);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setActiveDropdown(null), 150);
  };

  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
    setMobileExpanded(null);
    setMobileSubExpanded(null);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    location.pathname === href || (href !== "/" && location.pathname.startsWith(href + "/"));

  return (
    <>
      <header className="sticky top-0 left-0 right-0 z-50">
        <motion.nav
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full bg-white border-b border-gray-100 shadow-sm"
        >
          <div className="container relative mx-auto px-6 lg:px-8 flex items-center justify-between py-3 lg:py-4 gap-6">
            <Link to="/" className="flex items-center shrink-0" aria-label="Himalayan Sync — Home">
              <img
                src={logoImg}
                alt="Himalayan Sync — Journeys That Stay With You"
                className="h-16 w-auto object-contain mix-blend-multiply max-w-full md:h-20"
              />
            </Link>

            <div className="hidden lg:flex items-center gap-6 lg:gap-8 font-medium text-gray-700 text-sm xl:text-base">
              {navLinks.map((link) => {
                const isStandard = !link.categories && (link.columns?.length ?? 0) === 1;
                const open = activeDropdown === link.label;
                return (
                  <div
                    key={link.label}
                    className="relative"
                    onMouseEnter={() => (link.columns || link.categories) && openDropdown(link.label)}
                    onMouseLeave={() => (link.columns || link.categories) && scheduleClose()}
                  >
                    <Link
                      to={link.href}
                      className={`inline-flex items-center gap-1 py-2 transition-colors duration-200 ${
                        isActive(link.href) ? "text-accent" : "text-gray-700 hover:text-accent"
                      }`}
                    >
                      {link.label}
                      {(link.columns || link.categories) && (
                        <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                      )}
                    </Link>

                    <AnimatePresence>
                      {isStandard && open && link.columns && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.18 }}
                          onMouseEnter={() => openDropdown(link.label)}
                          onMouseLeave={scheduleClose}
                          className="absolute left-0 top-full mt-2 w-72 z-50"
                        >
                          <div className="absolute -top-2 left-0 right-0 h-2" aria-hidden />
                          <div className="bg-white shadow-xl border border-gray-100 rounded-xl p-3">
                            <ul className="space-y-0.5 max-h-[70vh] overflow-y-auto pr-1">
                              {(link.columns[0].items ?? []).map((child) => (
                                <li key={child.href}>
                                  <SmartLink
                                    to={child.href}
                                    target={child.target}
                                    rel={child.rel}
                                    className="block px-2 py-1.5 text-sm text-gray-700 hover:text-accent hover:bg-gray-50 rounded-md transition-colors"
                                  >
                                    {child.label}
                                  </SmartLink>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-3 shrink-0">
              <Button
                onClick={() => setBookingOpen(true)}
                className="bg-accent text-accent-foreground hover:bg-accent/90 font-medium text-sm px-6 py-2.5 rounded-full shadow-md hover:shadow-lg transition-all"
              >
                Customize Your Trip
              </Button>
            </div>

            <motion.button
              className="lg:hidden p-2 rounded-full text-foreground"
              onClick={() => setMobileOpen(!mobileOpen)}
              whileTap={{ scale: 0.9 }}
              aria-label="Toggle menu"
            >
              <AnimatePresence mode="wait">
                {mobileOpen ? (
                  <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <X size={24} />
                  </motion.div>
                ) : (
                  <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <Menu size={24} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Mega-menu panel */}
            <AnimatePresence>
              {(() => {
                const active = navLinks.find(
                  (l) => l.label === activeDropdown && ((l.columns?.length ?? 0) > 1 || !!l.categories),
                );
                if (!active) return null;

                // Sidebar + multi-column layout for Nepal / Bhutan / Tibet / India (categories)
                if (active.categories) {
                  if (!active.categories.length) return null;
                  const catIdx = activeCategory[active.label] ?? 0;
                  const currentCat = active.categories[catIdx] ?? active.categories[0];
                  return (
                    <motion.div
                      key={active.label}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2 }}
                      onMouseEnter={() => openDropdown(active.label)}
                      onMouseLeave={scheduleClose}
                      className="hidden lg:block absolute top-full left-0 right-0 mx-auto w-full max-w-6xl px-4 z-50"
                    >
                      <div className="h-3" aria-hidden />
                      <div className="bg-white shadow-xl border border-gray-100 rounded-xl grid grid-cols-[260px_1fr] overflow-hidden">
                        {/* Left sidebar — categories */}
                        <aside className="bg-gray-50 border-r border-gray-100 py-3 max-h-[70vh] overflow-y-auto">
                          <ul className="space-y-0.5">
                            {active.categories.map((c, i) => {
                              const isOn = i === catIdx;
                              return (
                                <li key={c.name}>
                                  <button
                                    type="button"
                                    onMouseEnter={() =>
                                      setActiveCategory((s) => ({ ...s, [active.label]: i }))
                                    }
                                    onFocus={() =>
                                      setActiveCategory((s) => ({ ...s, [active.label]: i }))
                                    }
                                    onClick={() =>
                                      setActiveCategory((s) => ({ ...s, [active.label]: i }))
                                    }
                                    className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left text-sm transition-colors ${
                                      isOn
                                        ? "bg-white text-accent font-semibold border-l-2 border-accent"
                                        : "text-gray-700 hover:text-accent hover:bg-white border-l-2 border-transparent"
                                    }`}
                                  >
                                    <span className="flex items-center gap-2 truncate">
                                      {c.badge && <span className="shrink-0">{c.badge}</span>}
                                      <span className="truncate">{c.name}</span>
                                    </span>
                                    <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </aside>

                        {/* Right panel — items in responsive grid */}
                        <div className="p-6 max-h-[70vh] overflow-y-auto">
                          <h4 className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] font-bold text-accent mb-4 pb-2 border-b border-gray-100">
                            {currentCat.badge && <span>{currentCat.badge}</span>}
                            <span>{currentCat.name}</span>
                          </h4>
                          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1">
                            {currentCat.items.map((child) => (
                              <li key={child.href} className="min-w-0">
                                <SmartLink
                                  to={child.href}
                                  target={child.target}
                                  rel={child.rel}
                                  className="block px-2 py-1.5 text-sm text-gray-700 hover:text-accent hover:bg-gray-50 rounded-md transition-colors truncate"
                                  title={child.label}
                                >
                                  {child.label}
                                </SmartLink>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  );
                }

                // Original columns mega-menu
                if (!active.columns) return null;
                const colCount = active.columns.length;
                return (
                  <motion.div
                    key={active.label}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2 }}
                    onMouseEnter={() => openDropdown(active.label)}
                    onMouseLeave={scheduleClose}
                    className="hidden lg:block absolute top-full left-0 right-0 mx-auto w-full max-w-5xl px-4 z-50"
                  >
                    <div className="h-3" aria-hidden />
                    <div
                      className="bg-white shadow-xl grid gap-6 p-6 border border-gray-100 rounded-xl"
                      style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
                    >
                      {active.columns.map((col) => (
                        <div key={col.heading} className="min-w-0">
                          <h4 className="text-[11px] uppercase tracking-[0.18em] font-bold text-accent mb-3 pb-2 border-b border-gray-100">
                            {col.heading}
                          </h4>
                          <div className="max-h-[60vh] overflow-y-auto pr-1 space-y-3">
                            {col.groups?.map((g) => (
                              <div key={g.subheading}>
                                <p className="px-2 pt-1 pb-1 text-[10px] uppercase tracking-[0.15em] font-semibold text-gray-500">
                                  {g.subheading}
                                </p>
                                <ul className="space-y-0.5">
                                  {g.items.map((child) => (
                                    <li key={child.href}>
                                      <SmartLink
                                        to={child.href}
                                        target={child.target}
                                        rel={child.rel}
                                        className="block px-2 py-1.5 text-sm text-gray-700 hover:text-accent hover:bg-gray-50 rounded-md transition-colors"
                                      >
                                        {child.label}
                                      </SmartLink>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                            {col.items && (
                              <ul className="space-y-0.5">
                                {col.items.map((child) => (
                                  <li key={child.href}>
                                    <SmartLink
                                      to={child.href}
                                      target={child.target}
                                      rel={child.rel}
                                      className="block px-2 py-1.5 text-sm text-gray-700 hover:text-accent hover:bg-gray-50 rounded-md transition-colors"
                                    >
                                      {child.label}
                                    </SmartLink>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })()}
            </AnimatePresence>
          </div>
        </motion.nav>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-40 lg:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
          >
            <motion.div
              className="absolute inset-0 bg-foreground/95 backdrop-blur-xl"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />

            <div className="relative h-full flex flex-col items-stretch px-8 overflow-y-auto pt-24 pb-32">
              <nav className="flex flex-col gap-1 max-w-md mx-auto w-full">
                {navLinks.map((link, i) => {
                  const hasChildren = !!link.columns || !!link.categories;
                  const mobileSections: { heading: string; badge?: string; items: LinkItem[] }[] = link.categories
                    ? link.categories.map((c) => ({ heading: c.name, badge: c.badge, items: c.items }))
                    : (link.columns ?? []).map((col) => ({
                        heading: col.heading,
                        items: [
                          ...(col.groups?.flatMap((g) => g.items) ?? []),
                          ...(col.items ?? []),
                        ],
                      }));
                  return (
                    <motion.div
                      key={link.label}
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                      transition={{ delay: i * 0.04, duration: 0.3 }}
                      className="border-b border-primary-foreground/10"
                    >
                      {hasChildren ? (
                        <>
                          <button
                            onClick={() => setMobileExpanded(mobileExpanded === link.label ? null : link.label)}
                            className={`w-full flex items-center justify-between py-4 font-display text-xl font-bold transition-colors ${
                              isActive(link.href) ? "text-accent" : "text-primary-foreground/80 hover:text-primary-foreground"
                            }`}
                          >
                            {link.label}
                            <ChevronDown className={`h-5 w-5 transition-transform ${mobileExpanded === link.label ? "rotate-180" : ""}`} />
                          </button>
                          <AnimatePresence>
                            {mobileExpanded === link.label && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.25 }}
                                className="overflow-hidden"
                              >
                                <div className="pb-4 space-y-1 max-h-[55vh] overflow-y-auto overscroll-contain pr-1">
                                  {mobileSections.map((section) => {
                                    const subKey = `${link.label}::${section.heading}`;
                                    const subOpen = mobileSubExpanded === subKey;
                                    return (
                                      <div key={section.heading} className="border-b border-primary-foreground/5 last:border-b-0">
                                        <button
                                          onClick={() => setMobileSubExpanded(subOpen ? null : subKey)}
                                          className="w-full flex items-center justify-between py-2.5 text-[11px] uppercase tracking-[0.2em] font-bold text-accent"
                                        >
                                          <span className="flex items-center gap-1.5">
                                            {section.badge && <span>{section.badge}</span>}
                                            <span>{section.heading}</span>
                                          </span>
                                          <ChevronDown className={`h-4 w-4 transition-transform ${subOpen ? "rotate-180" : ""}`} />
                                        </button>
                                        <AnimatePresence>
                                          {subOpen && (
                                            <motion.ul
                                              initial={{ height: 0, opacity: 0 }}
                                              animate={{ height: "auto", opacity: 1 }}
                                              exit={{ height: 0, opacity: 0 }}
                                              transition={{ duration: 0.2 }}
                                              className="overflow-hidden space-y-1.5 pl-2 pb-3"
                                            >
                                              {section.items.map((c) => (
                                                <li key={c.href}>
                                                  <SmartLink
                                                    to={c.href}
                                                    target={c.target}
                                                    rel={c.rel}
                                                    onClick={() => { setMobileOpen(false); setMobileSubExpanded(null); }}
                                                    className="block py-1 text-sm text-primary-foreground/70 hover:text-accent"
                                                  >
                                                    {c.label}
                                                  </SmartLink>
                                                </li>
                                              ))}
                                            </motion.ul>
                                          )}
                                        </AnimatePresence>
                                      </div>
                                    );
                                  })}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </>
                      ) : (
                        <Link
                          to={link.href}
                          onClick={() => setMobileOpen(false)}
                          className={`block py-4 font-display text-xl font-bold transition-colors ${
                            isActive(link.href) ? "text-accent" : "text-primary-foreground/80 hover:text-primary-foreground"
                          }`}
                        >
                          {link.label}
                        </Link>
                      )}
                    </motion.div>
                  );
                })}
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-8 flex flex-col items-center gap-4"
              >
                <Button
                  onClick={() => { setMobileOpen(false); setBookingOpen(true); }}
                  className="bg-accent text-accent-foreground hover:bg-accent/90 font-body text-base px-10 py-5 rounded-full shadow-elevated"
                >
                  Customize Your Trip
                </Button>
                <a href="tel:+9779808775138" className="flex items-center justify-center gap-2 font-body text-sm text-accent">
                  <Phone className="h-4 w-4" />
                  +977 980-8775138
                </a>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <CustomizeTripModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
      <BrochureModal />
    </>
  );
};

export default Navbar;
