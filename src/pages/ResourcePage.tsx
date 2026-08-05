import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RelatedResources from "@/components/RelatedResources";

const GUIDES: Record<string, { title: string; intro: string; sections: { heading: string; body: string }[] }> = {
  "altitude-guide": {
    title: "Altitude Sickness & Safety Guide",
    intro: "How we plan acclimatisation, spot early symptoms and respond above 3,000 m.",
    sections: [
      { heading: "Acclimatisation rules", body: "Above 3,000 m we gain no more than 400–500 m of sleeping altitude per day and build in dedicated rest days at Namche and Dingboche." },
      { heading: "Symptoms to report", body: "Headache, nausea, loss of appetite, disturbed sleep and dizziness. Tell your guide immediately — early descent is always the safest treatment." },
      { heading: "Our safety kit", body: "Every group carries a pulse oximeter, comprehensive first-aid kit and emergency oxygen on higher routes, with helicopter evacuation coordination from Kathmandu." },
    ],
  },
  "packing-guide": {
    title: "Trekking Equipment Checklist",
    intro: "Everything you need to carry — and everything you can rent in Kathmandu or Namche.",
    sections: [
      { heading: "Layering system", body: "Merino base layers, a fleece mid-layer, a -10°C down jacket and a waterproof hardshell cover every condition on the trail." },
      { heading: "Footwear", body: "Broken-in trekking boots, camp shoes and 3–4 pairs of merino socks. Never start a trek in new boots." },
      { heading: "Bags", body: "A 55–65L duffel carried by your porter plus a 30L daypack for water, layers and camera." },
    ],
  },
  "weather-guide": {
    title: "Himalayan Weather & Best Seasons",
    intro: "When to walk, what the skies do, and how weather affects Lukla flights.",
    sections: [
      { heading: "Spring (Mar–May)", body: "Warm days, rhododendron forests in bloom and stable mountain views — the busiest and most reliable window." },
      { heading: "Autumn (Sep–Nov)", body: "Crisp air, the clearest panoramas of the year and cold but dry nights at altitude." },
      { heading: "Flight delays", body: "Lukla flights depend on morning visibility. Build 1–2 buffer days into your international itinerary." },
    ],
  },
};

const ResourcePage = () => {
  const { slug = "" } = useParams();
  const guide = GUIDES?.[slug];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <main className="container mx-auto px-6 lg:px-8 pt-28 pb-16">
        {guide ? (
          <>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">{guide.title}</h1>
            <p className="text-white/70 max-w-2xl mb-10">{guide.intro}</p>
            <div className="grid md:grid-cols-3 gap-5">
              {guide.sections?.map((s) => (
                <div key={s.heading} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                  <h2 className="font-display text-lg font-semibold mb-2">{s.heading}</h2>
                  <p className="text-sm text-white/70 leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <h1 className="font-display text-3xl font-bold mb-3">Resource not found</h1>
            <Link to="/treks" className="text-emerald-300 hover:underline">Browse all treks</Link>
          </>
        )}
      </main>
      <RelatedResources />
      <Footer />
    </div>
  );
};

export default ResourcePage;
