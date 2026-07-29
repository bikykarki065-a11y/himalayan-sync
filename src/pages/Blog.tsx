import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { blogPosts as seedPosts, type BlogPost } from "@/data/blogPosts";

const STORAGE_KEY = "hs_admin_blog_posts";

const loadPosts = (): BlogPost[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as BlogPost[];
  } catch {
    /* ignore */
  }
  return seedPosts;
};

const Blog = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);

  useEffect(() => {
    setPosts(loadPosts());
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-32 pb-12 lg:pt-40 lg:pb-16 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto px-6 lg:px-8 text-center max-w-3xl">
          <p className="font-body text-sm uppercase tracking-[0.3em] text-accent font-medium mb-4">
            From the Journal
          </p>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
            Trail Notes &amp; Expedition Journal
          </h1>
          <p className="font-body text-lg text-muted-foreground leading-relaxed">
            Field reports, gear lists, route guides and stories from the trails of Nepal, Bhutan, Tibet and India.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-6 lg:px-8">
          {posts.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground font-body">
              No articles published yet. Check back soon.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((p) => (
                <Link
                  key={p.slug}
                  to={`/blog/${p.slug}`}
                  className="group block rounded-2xl border border-border bg-card overflow-hidden hover:border-accent transition-colors"
                >
                  {p.cover && (
                    <div className="aspect-[16/10] overflow-hidden">
                      <img
                        src={p.cover}
                        alt={p.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-7">
                    <p className="font-body text-xs uppercase tracking-[0.2em] text-accent font-medium mb-3">
                      {p.category}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-foreground mb-3 group-hover:text-accent transition-colors line-clamp-2">
                      {p.title}
                    </h2>
                    <p className="font-body text-muted-foreground leading-relaxed mb-5 line-clamp-3">
                      {p.excerpt}
                    </p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="inline-flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" /> {p.date}
                      </span>
                      <span className="inline-flex items-center gap-1 font-body text-primary font-medium group-hover:text-accent transition-colors">
                        Read <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Blog;
