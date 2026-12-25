import { Link } from "react-router-dom";
import { Calendar, ArrowRight } from "lucide-react";
import { useBlogs } from "@/hooks/useBlogs";

const LatestBlogs = () => {
  const { blogs, loading } = useBlogs(true);
  const posts = blogs.slice(0, 3);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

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

        {loading && posts.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-2xl border border-border bg-card p-7 animate-pulse h-64" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground font-body">
            No articles published yet. Check back soon for trail notes and expedition stories.
          </div>
        ) : (
          <div className="flex flex-row overflow-x-auto scrollbar-none snap-x snap-mandatory gap-4 px-4 -mx-4 md:mx-0 md:px-0 md:overflow-visible md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 lg:gap-8">
            {posts.map((p) => (
              <Link
                key={p.id || p.slug}
                to={`/blog/${p.slug}`}
                className="group block rounded-2xl border border-border bg-card overflow-hidden hover:border-accent transition-colors flex-shrink-0 w-[80vw] sm:w-[320px] snap-center md:w-auto md:flex-shrink"
              >
                {p.cover_image && (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
                    <img
                      src={p.cover_image}
                      alt={p.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="p-7">
                  <p className="font-body text-xs uppercase tracking-[0.2em] text-accent font-medium mb-3">{p.category}</p>
                  <h3 className="font-display text-2xl font-bold text-foreground mb-3 group-hover:text-accent transition-colors line-clamp-2">
                    {p.title}
                  </h3>
                  <p className="font-body text-muted-foreground leading-relaxed mb-5 line-clamp-3">{p.excerpt}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" /> {formatDate(p.published_at || p.date)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-body text-primary font-medium group-hover:text-accent transition-colors">
                      Read more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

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
