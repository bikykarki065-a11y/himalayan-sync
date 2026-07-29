import { useSocialLinks } from "@/hooks/useSocialLinks";
import SocialIcon from "@/components/SocialIcon";

const SocialFollowSection = () => {
  const { links, loading } = useSocialLinks();

  if (loading || links.length === 0) return null;

  return (
    <section className="py-16 bg-secondary/30">
      <div className="container mx-auto px-6 lg:px-8 text-center">
        <span className="font-body text-xs uppercase tracking-[0.3em] text-accent mb-3 block">
          Stay Connected
        </span>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
          Follow Our Journey
        </h2>
        <p className="font-body text-muted-foreground max-w-xl mx-auto mb-8">
          Get daily Himalayan inspiration, trek updates, and adventure stories.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {links.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.platform_name}
              className="group flex items-center gap-2 px-4 sm:px-5 py-3 rounded-full bg-background border border-border hover:border-accent hover:text-accent transition-all hover:shadow-md hover:scale-105"
            >
              <SocialIcon name={link.icon_name} className="h-4 w-4 text-accent" />
              <span className="font-body text-sm font-medium">{link.platform_name}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SocialFollowSection;
