import { Star, Quote, BadgeCheck, User } from "lucide-react";
import type { Testimonial } from "@/hooks/useTestimonials";

interface Props {
  testimonial: Testimonial;
}

const TestimonialCard = ({ testimonial: t }: Props) => {
  return (
    <div
      className="h-full rounded-2xl p-7 border border-white/15 flex flex-col"
      style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)" }}
    >
      <Quote className="h-7 w-7 text-accent/70 mb-4 shrink-0" />

      <div className="flex gap-0.5 mb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${i < t.rating ? "text-accent fill-accent" : "text-white/15"}`}
          />
        ))}
      </div>

      <p className="font-display text-base lg:text-lg text-primary-foreground/90 leading-relaxed italic mb-6 flex-1">
        "{t.content}"
      </p>

      <div className="flex items-center gap-3 pt-5 border-t border-white/10">
        {t.image_url ? (
          <img
            src={t.image_url}
            alt={t.name}
            loading="lazy"
            className="w-11 h-11 rounded-full object-cover border border-white/20 shrink-0"
          />
        ) : (
          <div className="w-11 h-11 rounded-full bg-accent/15 border border-accent/25 flex items-center justify-center shrink-0">
            <User className="h-5 w-5 text-accent" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="font-body font-semibold text-primary-foreground text-sm truncate">{t.name}</p>
            {t.is_verified && (
              <span title="Verified traveler" className="shrink-0">
                <BadgeCheck className="h-4 w-4 text-accent" />
              </span>
            )}
          </div>
          {t.is_verified && (
            <p className="font-body text-[10px] uppercase tracking-wider text-accent/80">Verified Traveler</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TestimonialCard;
