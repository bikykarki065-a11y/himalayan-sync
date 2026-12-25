import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Star, Clock, TrendingUp, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getMountainCardPhotos } from "@/data/babaGalleries";

interface TrekCardProps {
  image: string;
  title: string;
  slug?: string;
  region: string;
  days: number;
  difficulty: "Easy" | "Moderate" | "Challenging" | "Strenuous";
  price: number;
  rating: number;
  bestSeason: string;
}

const CLEAN_WEB_MOUNTAIN_FALLBACKS = [
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1486911278844-a81c5267e227?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
];

const difficultyColors: Record<string, string> = {
  Easy: "bg-green-500/10 text-green-700 border-green-200",
  Moderate: "bg-yellow-500/10 text-yellow-700 border-yellow-200",
  Challenging: "bg-accent/10 text-accent border-accent/20",
  Strenuous: "bg-red-500/10 text-red-700 border-red-200",
};

const isCleanPhotoUrl = (url: string): boolean => {
  if (!url || typeof url !== "string") return false;
  const lower = url.toLowerCase();
  if (lower.endsWith(".json") || lower.endsWith(".svg") || lower.includes("asset.json") || lower.includes("__l5e")) return false;
  if (lower.includes("qr") || lower.includes("logo") || lower.includes("watermark") || lower.includes("promo")) return false;
  return true;
};

import { getHimalayanSyncPhotos, getTrekCardImage } from "@/data/himalayanPhotos";
import { useCurrency } from "@/contexts/CurrencyContext";

const TrekCard = ({ image, title, slug, region, days, difficulty, price, rating, bestSeason }: TrekCardProps) => {
  const { formatPrice } = useCurrency();
  const localPhoto = getTrekCardImage(title, slug);
  const himalayanPhotos = getHimalayanSyncPhotos(title, slug);
  const primaryImage = localPhoto || himalayanPhotos[0] || (isCleanPhotoUrl(image) ? image : CLEAN_WEB_MOUNTAIN_FALLBACKS[0]);

  const [imgSrc, setImgSrc] = useState(primaryImage);

  useEffect(() => {
    setImgSrc(localPhoto || primaryImage);
  }, [title, slug, image, localPhoto, primaryImage]);

  const cardLink = slug ? `/treks/${slug}` : "#";

  return (
    <Link to={cardLink} className="block group">
      <div className="bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-elevated transition-all duration-500 hover:-translate-y-1 cursor-pointer">
        <div className="relative aspect-[4/3] sm:aspect-auto sm:h-64 overflow-hidden bg-muted">
          <img
            src={imgSrc}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
            width={800}
            height={1024}
            onError={() => {
              const hash = Math.abs((slug || title).split("").reduce((acc, char) => acc + char.charCodeAt(0), 0));
              setImgSrc(CLEAN_WEB_MOUNTAIN_FALLBACKS[hash % CLEAN_WEB_MOUNTAIN_FALLBACKS.length]);
            }}
          />
          <div className="absolute top-4 left-4">
            <Badge className={`${difficultyColors[difficulty] || difficultyColors.Moderate} font-body text-xs font-medium border px-3 py-1`}>
              {difficulty}
            </Badge>
          </div>
          <div className="absolute top-4 right-4 flex items-center gap-1 bg-foreground/60 backdrop-blur-sm rounded-full px-3 py-1">
            <Star className="h-3.5 w-3.5 text-accent fill-accent" />
            <span className="text-primary-foreground text-sm font-body font-medium">{rating}</span>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-1.5 text-muted-foreground mb-2">
            <MapPin className="h-3.5 w-3.5" />
            <span className="font-body text-xs uppercase tracking-wider">{region}</span>
          </div>

          <h3 className="font-display text-xl font-semibold text-foreground mb-3 group-hover:text-primary transition-colors break-words">
            {title}
          </h3>

          <div className="flex items-center gap-4 text-muted-foreground mb-5">
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              <span className="font-body text-sm tabular-nums">{days} Days</span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4" />
              <span className="font-body text-sm">{difficulty}</span>
            </div>
          </div>

          <div className="flex items-end justify-between pt-4 border-t border-border">
            <div>
              <span className="font-body text-xs text-muted-foreground">From</span>
              <p className="font-display text-2xl font-bold text-primary tabular-nums">{formatPrice(price)}</p>
            </div>
            <span className="font-body text-xs text-muted-foreground">Best: {bestSeason}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TrekCard;
