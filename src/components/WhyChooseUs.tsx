import { Shield, Users, Heart, Compass, Award, Leaf } from "lucide-react";
import { motion } from "framer-motion";
import whyImage from "@/assets/trek-annapurna.jpg";

const features = [
  { icon: Users, title: "Local Expert Guides", description: "Born and raised in the Himalayas. Our guides know the soul of the mountains." },
  { icon: Shield, title: "Safety First, Always", description: "Satellite phones, first-aid trained staff, acclimatization protocols on every trek." },
  { icon: Heart, title: "Small Group Intimacy", description: "Maximum 12 trekkers per group for a personalized, meaningful experience." },
  { icon: Leaf, title: "Sustainable Tourism", description: "Leave-no-trace ethos. Every trek supports local communities and the environment." },
  { icon: Compass, title: "Authentic Experiences", description: "Tea with Sherpa families, monastery visits and hidden trails only locals know." },
  { icon: Award, title: "TAAN & NMA Licensed", description: "Fully licensed by Nepal's official trekking and mountaineering associations." },
];

const WhyChooseUs = () => {
  return (
    <section id="why-choose-us" className="py-20 lg:py-28 bg-secondary/30 scroll-mt-24">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mx-auto mb-10 md:mb-14 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-primary mb-3">Why Himalayan Sync</p>
          <h2 className="font-display text-[clamp(1.5rem,5vw,3rem)] md:text-4xl lg:text-5xl font-bold text-foreground text-balance leading-tight">
            More than a trek. A transformation.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: image */}
          <div className="lg:col-span-5 h-full rounded-2xl overflow-hidden shadow-elevated">
            <img
              src={whyImage}
              alt="Himalayan trekkers on the trail with mountain backdrop"
              loading="lazy"
              className="w-full h-full object-cover rounded-2xl"
            />
          </div>

          {/* Right: feature cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                className="rounded-2xl bg-background border border-border p-4 sm:p-5 shadow-sm hover:shadow-lg transition-all duration-300 min-w-0"
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary mb-3">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-foreground mb-1.5 leading-tight">{feature.title}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
