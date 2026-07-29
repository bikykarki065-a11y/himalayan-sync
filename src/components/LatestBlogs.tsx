import { Link } from "react-router-dom";
import { Calendar, ArrowRight } from "lucide-react";

const posts = [
  {
    slug: "best-time-to-trek-everest-base-camp",
    title: "Best Time to Trek Everest Base Camp",
    excerpt: "A month-by-month guide to weather windows, crowd levels and Lukla flight reliability.",
    date: "May 12, 2026",
    category: "Trekking Guide",
  },
  {
    slug: "complete-packing-list-for-the-annapurna-circuit",
    title: "Complete Packing List for the Annapurna Circuit",
    excerpt: "What to bring, what to rent in Kathmandu and what to leave at home.",
    date: "Apr 28, 2026",
    category: "Preparation",
  },
  {
    slug: "altitude-sickness-prevention-and-on-trail-response",
    title: "Altitude Sickness: Prevention & On-Trail Response",
    excerpt: "Acclimatisation schedules, warning signs and when to descend immediately.",
    date: "Apr 09, 2026",
    category: "Safety",
  },
];

const LatestBlogs = () => {
  return (
    <section id="blog" className="py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="font-body text-sm uppercase tracking-[0.3em] text-accent font-medium mb-4">From the Journal</p>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-6">Latest Blogs &amp; Articles</h2>
          <p className="font-body text-lg text-muted-foreground leading-relaxed">
            Field notes, route guides and trail wisdom from our guides and recent expeditions.
          </p>
        </div>

        <div className="flex flex-row overflow-x-auto scrollbar-none snap-x snap-mandatory gap-4 px-4 -mx-4 md:mx-0 md:px-0 md:overflow-visible md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 lg:gap-8">
          {posts.map((p) => (
            <Link
              key={p.slug}
              to={`/blog/${p.slug}`}
              className="group block rounded-2xl border border-border bg-card overflow-hidden hover:border-accent transition-colors flex-shrink-0 w-[80vw] sm:w-[320px] snap-center md:w-auto md:flex-shrink"
            >
              <div className="p-7">
                <p className="font-body text-xs uppercase tracking-[0.2em] text-accent font-medium mb-3">{p.category}</p>
                <h3 className="font-display text-2xl font-bold text-foreground mb-3 group-hover:text-accent transition-colors">
                  {p.title}
                </h3>
                <p className="font-body text-muted-foreground leading-relaxed mb-5">{p.excerpt}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" /> {p.date}
                  </span>
                  <span className="inline-flex items-center gap-1 font-body text-primary font-medium group-hover:text-accent transition-colors">
                    Read more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-14">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 font-body text-primary font-medium hover:text-accent transition-colors text-lg group"
          >
            View All Articles
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default LatestBlogs;
