import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Briefcase, Code2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import GuideCard, { type AlpineGuide } from "@/components/GuideCard";

type Executive = {
  slug: string;
  name: string;
  title: string;
  blurb: string;
  image?: string;
};

const executives: Executive[] = [
  {
    slug: "shankar-karki",
    name: "Shankar Karki",
    title: "Managing Director",
    blurb:
      "Sets the operational standard for every expedition — from safety protocols and permit governance to bespoke itinerary architecture for discerning international clientele.",
    image: "/himalayan-sync-photo/shankar-karki.jpg",
  },
  {
    slug: "kiran-karki",
    name: "Kiran Karki",
    title: "Chief Technology Officer",
    blurb:
      "Engineers the digital backbone of Himalayan Sync — real-time tracking systems, secure client portals, and the platform infrastructure powering seamless global bookings.",
    image: "/himalayan-sync-photo/kiran-karki.jpg",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export const ExecutiveLeadership = () => (
  <section id="team" className="py-24 lg:py-32 bg-muted/40 scroll-mt-24">
    <div className="container mx-auto px-6 lg:px-8">
      {/* Executive Leadership */}
      <div className="text-center mb-14">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <span className="font-body text-xs uppercase tracking-[0.3em] text-accent mb-3 block">
            Executive Leadership
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Meet Our <span className="text-primary">Team</span>
          </h2>
          <p className="font-body text-muted-foreground max-w-2xl mx-auto">
            A corporate and technical leadership team engineered for reliability, safety, and
            uncompromising client experience across every Himalayan expedition.
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
        {executives.map((exec, i) => (
          <motion.div key={exec.slug} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <Link
              to={`/team/${exec.slug}`}
              className="group relative block overflow-hidden rounded-2xl bg-card border border-border p-6 shadow-card hover:shadow-elevated hover:border-primary/40 transition-all duration-500"
              aria-label={`View ${exec.name}'s profile`}
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-primary opacity-70" />
              <div className="mb-5 overflow-hidden rounded-2xl">
                <img
                  src={exec.image || "/himalayan-sync-photo/default-hero.jpg"}
                  alt={exec.name}
                  onError={(e) => {
                    e.currentTarget.src = "/himalayan-sync-photo/default-hero.jpg";
                  }}
                  className="w-full h-72 md:h-96 object-cover rounded-2xl shadow-sm group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="font-body text-[10px] uppercase tracking-[0.2em] text-accent">
                  {exec.title}
                </span>
                <h3 className="font-display text-2xl font-bold text-foreground mt-1">
                  {exec.name}
                </h3>
                <p className="font-body text-sm text-muted-foreground mt-3 leading-relaxed">
                  {exec.blurb}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-body font-semibold uppercase tracking-wider text-primary group-hover:gap-2.5 transition-all">
                  View Full Profile <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const fallbackGuides: AlpineGuide[] = [
  {
    id: "seed-guide-1",
    name: "Ramji Bista",
    role: "Senior Trekking Guide",
    experience_badge: "15+ Yrs Experience",
    photo_url: "/himalayan-sync photo/Ramji Bista 1.jpg",
    display_order: 1,
  },
  {
    id: "seed-guide-2",
    name: "Anish Karki",
    role: "High-Altitude Sirdar & Peak Specialist",
    experience_badge: "12+ Yrs Experience",
    photo_url: "/himalayan-sync photo/Anish Karki 1.jpg",
    display_order: 2,
  },
  {
    id: "seed-guide-3",
    name: "Shankar Karki",
    role: "Expedition Leader & Founder",
    experience_badge: "20+ Yrs Experience",
    photo_url: "/himalayan-sync-photo/shankar-karki.jpg",
    display_order: 3,
  },
];

function getLocalAdminGuides(): AlpineGuide[] | null {
  try {
    const raw = localStorage.getItem("hs_admin_team_members");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const guides = parsed
      .filter((m: any) => m.category === "Alpine Guides" && m.is_visible !== false)
      .map((m: any, idx: number) => ({
        id: m.id || `local-guide-${idx}`,
        name: m.name,
        role: m.role,
        experience_badge: m.experience || "Certified Guide",
        photo_url: m.image || "/himalayan-sync-photo/default-hero.jpg",
        display_order: idx + 1,
      }));
    return guides;
  } catch {
    return null;
  }
}

export const AlpineGuidesSection = () => {
  const [guides, setGuides] = useState<AlpineGuide[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const { data } = await (supabase.from as any)("alpine_guides")
          .select("id, name, role, experience_badge, photo_url, facebook_url, instagram_url, linkedin_url, display_order")
          .eq("is_visible", true)
          .order("display_order", { ascending: true });
        if (!mounted) return;
        const localGuides = getLocalAdminGuides();
        if (data && data.length > 0) {
          setGuides(data as AlpineGuide[]);
        } else if (localGuides && localGuides.length > 0) {
          setGuides(localGuides);
        } else {
          setGuides(fallbackGuides);
        }
      } catch {
        if (!mounted) return;
        const localGuides = getLocalAdminGuides();
        setGuides(localGuides && localGuides.length > 0 ? localGuides : fallbackGuides);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    const onTeamUpdated = () => load();
    window.addEventListener("hs_team_updated", onTeamUpdated);
    return () => {
      mounted = false;
      window.removeEventListener("hs_team_updated", onTeamUpdated);
    };
  }, []);

  return (
    <section id="alpine-guides" className="py-24 lg:py-32 bg-background scroll-mt-24">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center mb-12">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="font-body text-xs uppercase tracking-[0.3em] text-accent mb-3 block">
              Expedition Leadership
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              Alpine <span className="text-primary">Guides</span>
            </h2>
            <p className="font-body text-muted-foreground max-w-2xl mx-auto">
              Field-tested professionals with decades of combined experience across the world's
              most demanding mountain terrain.
            </p>
          </motion.div>
        </div>

        {loading ? (
          <div className="text-center text-sm text-muted-foreground py-10">Loading guides…</div>
        ) : guides.length === 0 ? (
          <div className="text-center text-sm text-muted-foreground py-10">
            No guides published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {guides.map((g, i) => (
              <GuideCard key={g.id} guide={g} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

const MeetOurTeam = () => {
  return (
    <>
      <ExecutiveLeadership />
      <AlpineGuidesSection />
    </>
  );
};

export default MeetOurTeam;
