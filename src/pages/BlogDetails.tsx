import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Clock, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { blogPosts, getBlogBySlug, type BlogPost } from "@/data/blogPosts";
import { supabase } from "@/integrations/supabase/client";

const BlogDetails = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | undefined>(() => getBlogBySlug(slug));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const { data, error } = await (supabase.from as any)("blog_posts")
          .select("*")
          .eq("slug", slug)
          .maybeSingle();
        if (cancelled) return;
        if (error || !data) {
          setPost(getBlogBySlug(slug) ?? blogPosts[0]);
          return;
        }
        setPost({
          slug: data.slug,
          title: data.title,
          category: data.category ?? "Article",
          date: data.date ?? new Date(data.created_at).toLocaleDateString(),
          readTime: data.read_time ?? "5 min read",
          cover: data.cover ?? blogPosts[0].cover,
          excerpt: data.excerpt ?? "",
          body: data.body ?? "",
        });
      } catch {
        // network/Supabase failure — fall back to local schema seamlessly
        if (!cancelled) setPost(getBlogBySlug(slug) ?? blogPosts[0]);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const active = post ?? blogPosts[0];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero media header */}
      <section className="relative w-full min-h-[50vh] md:min-h-[70vh] lg:min-h-[80vh] flex items-end overflow-hidden">
        <img
          src={active.cover}
          alt={active.title}
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="relative container mx-auto px-6 lg:px-8 pb-12 md:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <span className="inline-block px-3 py-1 rounded-full text-xs uppercase tracking-[0.2em] font-body font-semibold bg-accent text-accent-foreground mb-5">
              {active.category}
            </span>
            <h1 className="font-display text-2xl md:text-4xl lg:text-5xl font-bold text-primary-foreground leading-tight">
              {active.title}
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Article body */}
      <article className="max-w-3xl mx-auto px-4 md:px-6 py-12 md:py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent mb-8"
        >
          <ArrowLeft className="h-4 w-4" /> Back to all articles
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground border-b border-border pb-6 mb-8">
          <span className="inline-flex items-center gap-2">
            <Calendar className="h-4 w-4" /> {active.date}
          </span>
          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4" /> {active.readTime}
          </span>
        </div>

        <div
          className="prose prose-lg lg:prose-xl max-w-none prose-headings:font-display prose-headings:text-foreground prose-p:text-foreground/85 prose-p:leading-relaxed prose-a:text-accent"
          dangerouslySetInnerHTML={{ __html: active.body }}
        />
      </article>

      {/* Related */}
      <section className="container mx-auto px-6 lg:px-8 pb-20">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-8">
          More from the Journal
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogPosts
            .filter((p) => p.slug !== active.slug)
            .map((p) => (
              <Link
                key={p.slug}
                to={`/blog/${p.slug}`}
                className="group block rounded-2xl border border-border bg-card overflow-hidden hover:border-accent transition-colors"
              >
                <div className="p-6">
                  <p className="text-xs uppercase tracking-[0.2em] text-accent font-semibold mb-3">
                    {p.category}
                  </p>
                  <h3 className="font-display text-xl font-bold text-foreground group-hover:text-accent transition-colors">
                    {p.title}
                  </h3>
                </div>
              </Link>
            ))}
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default BlogDetails;
