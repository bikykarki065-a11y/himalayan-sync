import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Award, Heart, Leaf, Mountain, Users, Globe, MapPin, Star, ChevronRight, MessageCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import WhatsAppButton from "@/components/WhatsAppButton";
import MeetOurTeam from "@/components/MeetOurTeam";
import BookingModal from "@/components/BookingModal";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useConfigMap } from "@/hooks/useSiteConfig";

import aboutHero from "@/assets/about-hero.jpg";
import teamFallback from "@/assets/team-1.jpg";

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const stats = [
  { value: "12+", label: "Years of Experience" },
  { value: "5,000+", label: "Happy Trekkers" },
  { value: "50+", label: "Trek Routes" },
  { value: "100%", label: "Safety Record" },
];

interface StaffMember {
  id: string;
  full_name: string;
  post: string;
  bio: string;
  experience: string;
  profile_image_url: string | null;
  phone?: string | null;
}

const timeline = [
  { year: "2013", title: "Founded in Thamel", desc: "Started with a vision to share authentic Himalayan experiences with the world." },
  { year: "2015", title: "TAAN Licensed", desc: "Officially recognized by the Trekking Agencies' Association of Nepal." },
  { year: "2018", title: "NMA Certified", desc: "Received Nepal Mountaineering Association certification for peak climbing expeditions." },
  { year: "2020", title: "Sustainability Pledge", desc: "Launched zero-waste trekking initiative and community reforestation program." },
  { year: "2024", title: "5,000+ Trekkers Served", desc: "Milestone of guiding over 5,000 adventurers with a perfect safety record." },
];

const sustainability = [
  { icon: Leaf, title: "Zero-Waste Treks", desc: "We carry out every piece of waste from our treks, leaving trails cleaner than we found them." },
  { icon: Heart, title: "Community Support", desc: "10% of profits fund schools, clinics, and infrastructure in remote mountain communities." },
  { icon: Globe, title: "Carbon Offset", desc: "We offset carbon from all international flights for our trekkers through reforestation." },
  { icon: Users, title: "Fair Wages", desc: "All porters and guides receive industry-leading wages, insurance, and equipment." },
];

const About = () => {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [team, setTeam] = useState<StaffMember[]>([]);
  const [activeMember, setActiveMember] = useState<StaffMember | null>(null);
  const { config } = useConfigMap();

  const founder = {
    name: config.founder_name || "Unish Karki",
    title: config.founder_title || "Co-Founder & Chief Strategy Officer",
    image: config.founder_image_url || teamFallback,
    bio:
      config.founder_bio ||
      "Unish Karki is the co-founder and driving force behind the technological evolution and premium client logistics at Himalayan Sync Treks. Combining a deep-rooted passion for Himalayan tourism with a background in modern web development and digital systems architecture, Unish built the operational backbone that connects remote mountain trails to adventurers worldwide. He envisioned an agency where cutting-edge travel technology perfectly synchronizes with raw, authentic outdoor hospitality.\n\nWhile managing our global client pipelines and strategic partnerships, Unish works hand-in-hand with Shankar to ensure every custom itinerary is meticulously organized before a traveler ever steps off the flight in Kathmandu. From orchestrating real-time safety tracking systems to refining premium eco-tourism frameworks, his leadership guarantees that Himalayan Sync operates at the highest modern standards of reliability, transparency, and seamless execution.",
  };

  useEffect(() => {
    const fetchTeam = async () => {
      const { data } = await (supabase.from as any)("staff_profiles")
        .select("id, full_name, post, bio, experience, profile_image_url, phone")
        .eq("is_visible", true)
        .order("sort_order", { ascending: true });
      if (data) setTeam(data);
    };
    fetchTeam();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative h-[70vh] min-h-[500px] flex items-center justify-center overflow-hidden">
        <motion.img
          src={aboutHero}
          alt="Himalayan Sync Treks team on a mountain trail"
          className="absolute inset-0 w-full h-full object-cover"
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 8, ease: "linear" }}
          width={1920}
          height={800}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/60 via-foreground/30 to-foreground/70" />
        <div className="relative z-10 text-center px-6 max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="inline-block font-body text-xs uppercase tracking-[0.3em] text-accent mb-4">Since 2013</span>
            <h1 className="font-display text-5xl md:text-7xl font-bold text-primary-foreground mb-6">Our Story</h1>
            <p className="font-body text-lg md:text-xl text-primary-foreground/80 max-w-2xl mx-auto leading-relaxed">
              Born in the shadow of Everest, we connect souls with the Himalayas through authentic, sustainable, and life-changing adventures.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="relative z-10 -mt-16">
        <div className="container mx-auto px-6 lg:px-8">
          <motion.div
            className="bg-card rounded-2xl shadow-elevated grid grid-cols-2 lg:grid-cols-4 divide-x divide-border"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            {stats.map((s) => (
              <div key={s.label} className="text-center py-8 px-4">
                <span className="font-display text-3xl md:text-4xl font-bold text-primary">{s.value}</span>
                <p className="font-body text-sm text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-24 lg:py-32">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div custom={0} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <span className="font-body text-xs uppercase tracking-[0.3em] text-accent mb-3 block">Who We Are</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">
                Rooted in the Mountains, <span className="text-primary">Driven by Passion</span>
              </h2>
              <div className="space-y-5 font-body text-muted-foreground leading-relaxed">
                <p>Himalayan Sync Treks was founded by Shankar, a veteran Managing Director and professional mountain guide who has spent more than two precious decades living and breathing the trail. Having guided countless teams to Everest Base Camp and familiar with every single stone on the path, Shankar built this company on a simple promise: you are always in safe hands.</p>
                <p>After investing 20 years guiding for corporate agencies, Shankar and his elite team broke away from the cookie-cutter model to establish an honest, independent operator. We don't do mass-produced, off-the-shelf tourism. We design customized itineraries structured around your personal rhythm, prioritizing absolute safety, premium local expertise, and transparent service that actually looks after you on the mountain.</p>
                <p>Licensed by TAAN and certified by NMA, we combine world-class safety standards with the warmth of Nepali hospitality.</p>
              </div>

              {/* Core Philosophy callout */}
              <div className="mt-10 rounded-2xl border-l-4 border-primary bg-primary/5 p-6">
                <h3 className="font-display text-xl md:text-2xl font-bold text-foreground mb-3">
                  When Shankar Leads the Line, Everything Turns Out Fine
                </h3>
                <p className="font-body text-sm md:text-base text-muted-foreground leading-relaxed">
                  True Himalayan guiding isn't about forcing your way through physical pain or racing to the next milestone; it's about reading the mountain. We reject the corporate culture of rushed schedules that lead to emergency helicopter evacuations. We slow down the pace, read your body's signals, and ensure you adapt perfectly so that you genuinely enjoy the crisp, unforgettable evenings in Gorak Shep rather than just surviving them.
                </p>
              </div>
              <div className="flex gap-4 mt-8">
                <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-full">
                  <Shield className="h-4 w-4 text-accent" />
                  <span className="font-body text-xs font-semibold text-foreground">TAAN Licensed</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-full">
                  <Award className="h-4 w-4 text-accent" />
                  <span className="font-body text-xs font-semibold text-foreground">NMA Certified</span>
                </div>
              </div>
            </motion.div>

            <motion.div custom={2} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <div className="relative pl-8 border-l-2 border-primary/20 space-y-10">
                {timeline.map((item, i) => (
                  <motion.div key={item.year} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="relative">
                    <div className="absolute w-4 h-4 rounded-full bg-primary border-4 border-background" style={{ left: "-1.55rem", top: "0.25rem" }} />
                    <span className="font-body text-xs font-bold text-accent uppercase tracking-wider">{item.year}</span>
                    <h4 className="font-display text-lg font-semibold text-foreground mt-1">{item.title}</h4>
                    <p className="font-body text-sm text-muted-foreground mt-1">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Meet Our Founder — admin-editable via site_config keys: founder_name, founder_title, founder_image_url, founder_bio */}
      <section id="founder" className="py-24 lg:py-32 bg-background scroll-mt-24">
        <div className="container mx-auto px-6 lg:px-8">
          <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="font-body text-xs uppercase tracking-[0.3em] text-accent mb-3 block">Leadership</span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground">
              Meet Our <span className="text-primary">Founder</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center max-w-6xl mx-auto">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
              <div className="relative rounded-3xl overflow-hidden shadow-elevated aspect-[4/5] bg-muted">
                <img
                  src={founder.image}
                  alt={`${founder.name} — ${founder.title}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <span className="inline-block bg-accent text-accent-foreground text-[10px] font-body font-bold uppercase tracking-wider px-3 py-1.5 rounded-full">
                    Est. 2013 · Kathmandu
                  </span>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.1 }}>
              <span className="font-body text-xs uppercase tracking-[0.3em] text-accent mb-3 block">{founder.title}</span>
              <h3 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6 break-words">
                {founder.name}
              </h3>
              <div className="space-y-4 font-body text-muted-foreground leading-relaxed whitespace-pre-line">
                {founder.bio}
              </div>
              <div className="mt-8 pt-6 border-t border-border flex items-center gap-4 flex-wrap">
                <div className="font-display text-2xl text-primary italic">— Unish Karki</div>
                <span className="font-body text-xs text-muted-foreground uppercase tracking-wider">
                  Co-Founder, Himalayan Sync Treks
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Meet Our Team — Executive Leadership + Alpine Guides */}
      <MeetOurTeam />

      {/* Sustainability */}
      <section className="py-24 lg:py-32">
        <div className="container mx-auto px-6 lg:px-8">
          <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="font-body text-xs uppercase tracking-[0.3em] text-accent mb-3 block">Our Commitment</span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              Sustainability <span className="text-primary">First</span>
            </h2>
            <p className="font-body text-muted-foreground max-w-2xl mx-auto">
              We believe the mountains that give us so much deserve our protection in return.
            </p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {sustainability.map(({ icon: Icon, title, desc }, i) => (
              <motion.div key={title} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                className="text-center p-8 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-card transition-all duration-500 group">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <Icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-display text-xl font-bold text-foreground mb-3">{title}</h3>
                <p className="font-body text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 lg:py-32 bg-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent rounded-full blur-[120px]" />
        </div>
        <div className="container mx-auto px-6 lg:px-8 relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <Mountain className="h-12 w-12 text-accent mx-auto mb-6" />
            <h2 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-6">
              Ready to Sync with the Himalayas?
            </h2>
            <p className="font-body text-lg text-primary-foreground/70 mb-10 max-w-xl mx-auto">
              Let our team of Sherpa experts craft your perfect Himalayan adventure.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => setBookingOpen(true)} className="bg-accent text-accent-foreground hover:bg-accent/90 font-body text-lg px-10 py-6 rounded-full shadow-elevated hover:scale-[1.02] transition-all">
                Book Your Adventure <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
              <a href="https://wa.me/9779808775138?text=Hi!%20I'd%20like%20to%20learn%20more%20about%20Himalayan%20Sync%20Treks." target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 font-body text-lg px-10 py-6 rounded-full">
                  Chat on WhatsApp
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <Newsletter />
      <Footer />
      <WhatsAppButton />
      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />

      {/* Team member modal */}
      <Dialog open={!!activeMember} onOpenChange={(o) => !o && setActiveMember(null)}>
        <DialogContent className="sm:max-w-2xl p-0 overflow-hidden">
          {activeMember && (
            <div className="grid sm:grid-cols-[240px_1fr]">
              <div className="aspect-square sm:aspect-auto bg-muted overflow-hidden">
                {activeMember.profile_image_url ? (
                  <img src={activeMember.profile_image_url} alt={activeMember.full_name}
                    className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Users className="h-20 w-20 text-muted-foreground/30" />
                  </div>
                )}
              </div>
              <div className="p-6 sm:p-8">
                <DialogHeader>
                  <DialogTitle className="font-display text-2xl">{activeMember.full_name}</DialogTitle>
                </DialogHeader>
                <p className="text-primary font-semibold mt-1">{activeMember.post}</p>
                {activeMember.experience && (
                  <span className="inline-block mt-3 bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border border-accent/20">
                    {activeMember.experience}
                  </span>
                )}
                {activeMember.bio && (
                  <p className="text-sm text-muted-foreground mt-4 leading-relaxed whitespace-pre-line">
                    {activeMember.bio}
                  </p>
                )}
                {activeMember.phone && (
                  <a
                    href={`https://wa.me/${activeMember.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hi ${activeMember.full_name.split(" ")[0]}, I'd like to chat about a Himalayan Sync trek.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] text-white text-sm font-semibold hover:bg-[#1ebe57] hover:scale-105 transition-all"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat via WhatsApp
                  </a>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default About;
