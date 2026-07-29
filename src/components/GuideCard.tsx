import { motion } from "framer-motion";
import { Award, Facebook, Instagram, Linkedin, Mountain, Pencil, Trash2 } from "lucide-react";

export type AlpineGuide = {
  id: string;
  name: string;
  role: string;
  experience_badge: string;
  photo_url?: string | null;
  facebook_url?: string | null;
  instagram_url?: string | null;
  linkedin_url?: string | null;
  display_order?: number;
};

interface Props {
  guide: AlpineGuide;
  index?: number;
  isAdmin?: boolean;
  onEdit?: (g: AlpineGuide) => void;
  onDelete?: (g: AlpineGuide) => void;
}

const socialLinkClass =
  "w-8 h-8 rounded-full bg-muted border border-border flex items-center justify-center text-muted-foreground hover:text-white hover:bg-emerald-600 hover:border-emerald-600 transition-colors";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const GuideCard = ({ guide, index = 0, isAdmin, onEdit, onDelete }: Props) => {
  return (
    <motion.article
      custom={index}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      whileHover={{ y: -4 }}
      className="group relative rounded-2xl overflow-hidden bg-card border border-border hover:border-emerald-600/40 transition-all duration-500 shadow-card hover:shadow-elevated"
    >
      {/* Compact fixed-height image container (h-48) */}
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-slate-50 via-slate-100 to-sky-100">
        {guide.photo_url ? (
          <img
            src={guide.photo_url}
            alt={guide.name}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-[900ms] ease-out"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-white/80 backdrop-blur-sm border border-slate-200 shadow-sm flex items-center justify-center">
              <Mountain className="h-7 w-7 text-primary/70" strokeWidth={1.5} />
            </div>
          </div>
        )}

        {guide.experience_badge && (
          <div className="absolute top-3 right-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700/90 text-white text-[10px] font-body font-bold uppercase tracking-wider px-2.5 py-1 shadow-md ring-1 ring-emerald-900/10">
              <Award className="h-3 w-3" />
              {guide.experience_badge}
            </span>
          </div>
        )}

        {isAdmin && (
          <div className="absolute top-3 left-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {onEdit && (
              <button
                onClick={() => onEdit(guide)}
                className="w-8 h-8 rounded-full bg-white/95 border border-border shadow-md flex items-center justify-center text-foreground hover:text-primary transition-colors"
                aria-label="Edit guide"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(guide)}
                className="w-8 h-8 rounded-full bg-white/95 border border-border shadow-md flex items-center justify-center text-foreground hover:text-red-600 transition-colors"
                aria-label="Delete guide"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-border">
        <h3 className="font-display text-lg font-bold text-foreground break-words leading-tight">
          {guide.name}
        </h3>
        <p className="font-body text-[11px] text-primary font-semibold uppercase tracking-wider mt-1">
          {guide.role}
        </p>
        <div className="mt-3 flex items-center gap-2">
          {guide.facebook_url && (
            <a href={guide.facebook_url} target="_blank" rel="noopener noreferrer" aria-label={`${guide.name} on Facebook`} className={socialLinkClass}>
              <Facebook className="h-3.5 w-3.5" />
            </a>
          )}
          {guide.instagram_url && (
            <a href={guide.instagram_url} target="_blank" rel="noopener noreferrer" aria-label={`${guide.name} on Instagram`} className={socialLinkClass}>
              <Instagram className="h-3.5 w-3.5" />
            </a>
          )}
          {guide.linkedin_url && (
            <a href={guide.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label={`${guide.name} on LinkedIn`} className={socialLinkClass}>
              <Linkedin className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
};

export default GuideCard;
