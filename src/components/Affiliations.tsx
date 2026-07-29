import { Leaf, Award, ShieldCheck, Users } from "lucide-react";

const affiliations = [
  {
    name: "Travelife Partner",
    focus: "Sustainable tourism certification",
    body: "Travelife's internationally recognised framework benchmarks our operations against 200+ sustainability criteria — from energy and waste to labour standards and community impact.",
  },
  {
    name: "TAAN — Trekking Agencies' Association of Nepal",
    focus: "Licensed Himalayan travel agency",
    body: "As an active TAAN member, we operate under Nepal's official trekking code of conduct, guaranteeing insured guides, transparent pricing, and government-audited safety practices on every departure.",
  },
  {
    name: "NMA — Nepal Mountaineering Association",
    focus: "Certified peak climbing operator",
    body: "Our NMA licence authorises us to lead permitted expeditions on 33 trekking peaks, with UIAA-aligned rope-fixing standards and rescue-ready climbing sirdars on every rope team.",
  },
  {
    name: "IPPG — International Porter Protection Group",
    focus: "Porter welfare guidelines",
    body: "We follow IPPG guidelines: fair wages above the government minimum, weight limits, insured medical evacuation, warm clothing and shelter at every high-altitude camp.",
  },
];

const practices = [
  { icon: Leaf, title: "Carbon-conscious itineraries", body: "We measure the emissions of every trek and offset them through verified reforestation partners in the Terai and Solukhumbu districts." },
  { icon: ShieldCheck, title: "Leave-no-trace operations", body: "Reusable water systems replace 30,000+ single-use plastic bottles per season; all non-biodegradable waste is packed out and processed in Kathmandu." },
  { icon: Users, title: "Fair-wage porter welfare", body: "IPPG-aligned load limits, four-season clothing, and full medical + evacuation insurance for every porter on our expeditions." },
  { icon: Award, title: "Community reinvestment", body: "5% of every booking funds schools, health posts and clean-water projects along the Everest, Annapurna and Manaslu trails." },
];

const Affiliations = () => {
  return (
    <section
      id="affiliations"
      aria-labelledby="affiliations-heading"
      className="py-20 lg:py-28 bg-secondary/40"
    >
      <div className="container mx-auto px-4 lg:px-8">
        <header className="max-w-3xl mx-auto text-center mb-12 md:mb-16">
          <p className="text-xs uppercase tracking-[0.3em] text-primary mb-3">Affiliations &amp; Sustainability</p>
          <h2 id="affiliations-heading" className="font-display text-[clamp(1.75rem,5vw,3rem)] md:text-4xl lg:text-5xl font-bold text-foreground text-balance leading-tight">
            A licensed Himalayan travel agency committed to certified, eco-friendly mountain tours.
          </h2>
          <p className="font-body text-muted-foreground text-lg leading-relaxed mt-5">
            Sustainable trekking in Nepal is not a marketing badge for us — it is a set of audited practices we
            renew every year with Travelife, TAAN, NMA and the International Porter Protection Group. Trek with a
            fully licensed, insurance-backed operator whose sustainability commitments are independently verified.
          </p>
        </header>

        {/* Partner grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 mb-14">
          {affiliations.map((a) => (
            <article key={a.name} className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-elevated transition-shadow">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Award className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-lg md:text-xl font-bold text-foreground">{a.name}</h3>
                  <p className="text-xs uppercase tracking-wider text-accent font-medium mt-1">{a.focus}</p>
                  <p className="font-body text-sm md:text-base text-muted-foreground leading-relaxed mt-3">{a.body}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Green practices */}
        <div className="bg-card border border-border rounded-2xl p-6 md:p-10">
          <h3 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2 text-center">
            Our green practices in the mountains
          </h3>
          <p className="text-center text-muted-foreground max-w-2xl mx-auto mb-8">
            Certified eco-friendly mountain tours, low-impact logistics and porter welfare guidelines we apply on every departure.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {practices.map((p) => (
              <div key={p.title} className="text-left">
                <div className="inline-flex items-center justify-center h-11 w-11 rounded-lg bg-emerald-500/10 text-emerald-700 mb-3">
                  <p.icon className="h-5 w-5" />
                </div>
                <h4 className="font-display font-bold text-foreground mb-1.5">{p.title}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Affiliations;
