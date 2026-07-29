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
  icon: typeof Briefcase;
};

const executives: Executive[] = [
  {
    slug: "shankar-karki",
    name: "Shankar Karki",
    title: "Managing Director",
    blurb:
      "Sets the operational standard for every expedition — from safety protocols and permit governance to bespoke itinerary architecture for discerning international clientele.",
    icon: Briefcase,
  },
  {
    slug: "kiran-karki",
    name: "Kiran Karki",
    title: "Chief Technology Officer",
    blurb:
      "Engineers the digital backbone of Himalayan Sync — real-time tracking systems, secure client portals, and the platform infrastructure powering seamless global bookings.",
    icon: Code2,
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

const MeetOurTeam = () => {
  const [guides, setGuides] = useState<AlpineGuide[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await (supabase.from as any)("alpine_guides")
        .select("id, name, role, experience_badge, photo_url, facebook_url, instagram_url, linkedin_url, display_order")
        .eq("is_visible", true)
        .order("display_order", { ascending: true });
      if (mounted) {
        setGuides((data ?? []) as AlpineGuide[]);
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto mb-24 lg:mb-28">
          {executives.map((exec, i) => {
            const Icon = exec.icon;
            return (
              <motion.div key={exec.slug} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <Link
                  to={`/team/${exec.slug}`}
                  className="group relative block overflow-hidden rounded-2xl bg-card border border-border p-8 shadow-card hover:shadow-elevated hover:border-primary/40 transition-all duration-500"
                  aria-label={`View ${exec.name}'s profile`}
                >
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-primary opacity-70" />
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/15 transition-colors">
                      <Icon className="h-6 w-6 text-primary" />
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
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Alpine Guides header */}
        <div className="text-center mb-8">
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

export default MeetOurTeam;
