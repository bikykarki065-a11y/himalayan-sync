import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Briefcase, Code2, Mail, MessageCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";

const executives = {
  "shankar-karki": {
    name: "Shankar Karki",
    title: "Managing Director",
    icon: Briefcase,
    bio: [
      "Shankar Karki is the Managing Director of Himalayan Sync Treks and a veteran mountain guide with more than two decades of frontline expedition leadership across the Nepalese Himalaya. He founded the company on a simple principle: every guest is always in safe hands.",
      "After 20 years guiding under large corporate agencies, Shankar broke away from the cookie-cutter model to build an independent, honest operator focused on customized itineraries, absolute safety, and transparent premium service — from Everest Base Camp to Kanchenjunga and beyond.",
    ],
    highlights: [
      "20+ years of Himalayan expedition leadership",
      "Government-licensed lead expedition guide",
      "Author of Himalayan Sync safety & acclimatization protocols",
    ],
  },
  "kiran-karki": {
    name: "Kiran Karki",
    title: "Chief Technology Officer",
    icon: Code2,
    bio: [
      "Kiran Karki leads the technology and digital operations at Himalayan Sync Treks. He engineers the platforms that keep our expeditions synchronized — from real-time tracking systems and client portals to the booking infrastructure powering our global clientele.",
      "With a background bridging modern web architecture and Himalayan tourism logistics, Kiran ensures every international guest experiences a seamless, reliable, and secure digital journey from first inquiry to summit day.",
    ],
    highlights: [
      "Platform architecture & real-time tracking systems",
      "Secure client portals and payment infrastructure",
      "Digital operations across international bookings",
    ],
  },
} as const;

const TeamMember = () => {
  const { id = "" } = useParams();
  const exec = executives[id as keyof typeof executives];

  if (!exec) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-6 py-32 text-center">
          <h1 className="font-display text-3xl font-bold text-foreground">Profile not found</h1>
          <Link to="/about" className="text-primary underline mt-4 inline-block">Back to About</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const Icon = exec.icon;
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <section className="pt-28 pb-20 bg-muted/40">
        <div className="container mx-auto px-6 lg:px-8 max-w-5xl">
          <Link to="/about#team" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-8">
            <ArrowLeft className="h-4 w-4" /> Back to Team
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 bg-card border border-border rounded-2xl p-8 lg:p-12 shadow-card">
            <div className="lg:col-span-1">
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-slate-50 via-slate-100 to-sky-100 border border-border flex items-center justify-center">
                <div className="w-28 h-28 rounded-full bg-white/90 border border-slate-200 shadow-sm flex items-center justify-center">
                  <Icon className="h-12 w-12 text-primary" strokeWidth={1.5} />
                </div>
              </div>
            </div>
            <div className="lg:col-span-2">
              <span className="font-body text-[11px] uppercase tracking-[0.25em] text-accent">
                {exec.title}
              </span>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-2">
                {exec.name}
              </h1>
              <div className="mt-6 space-y-4 font-body text-muted-foreground leading-relaxed">
                {exec.bio.map((p, i) => <p key={i}>{p}</p>)}
              </div>

              <div className="mt-8">
                <h2 className="font-display text-lg font-semibold text-foreground mb-3">Highlights</h2>
                <ul className="space-y-2">
                  {exec.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild>
                  <a href="https://wa.me/9779808775138" target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4 mr-2" /> Chat via WhatsApp
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="mailto:himalayansynctreks@gmail.com">
                    <Mail className="h-4 w-4 mr-2" /> Email {exec.name.split(" ")[0]}
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default TeamMember;
