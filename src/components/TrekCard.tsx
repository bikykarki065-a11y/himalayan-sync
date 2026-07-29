import { Link } from "react-router-dom";
import { Star, Clock, TrendingUp, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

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

const difficultyColors: Record<string, string> = {
  Easy: "bg-green-500/10 text-green-700 border-green-200",
  Moderate: "bg-yellow-500/10 text-yellow-700 border-yellow-200",
  Challenging: "bg-accent/10 text-accent border-accent/20",
  Strenuous: "bg-red-500/10 text-red-700 border-red-200",
};

const TrekCard = ({ image, title, slug, region, days, difficulty, price, rating, bestSeason }: TrekCardProps) => {
  return (
    <div className="group bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-elevated transition-all duration-500 hover:-translate-y-1 cursor-pointer">
      <div className="relative aspect-[4/3] sm:aspect-auto sm:h-64 overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
          width={800}
          height={1024}
        />
        <div className="absolute top-4 left-4">
          <Badge className={`${difficultyColors[difficulty]} font-body text-xs font-medium border px-3 py-1`}>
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
            <span className="font-body text-sm">{days} Days</span>
          </div>
          <div className="flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4" />
            <span className="font-body text-sm">{difficulty}</span>
          </div>
        </div>

        <div className="flex items-end justify-between pt-4 border-t border-border">
          <div>
            <span className="font-body text-xs text-muted-foreground">From</span>
            <p className="font-display text-2xl font-bold text-primary">${price}</p>
          </div>
          <span className="font-body text-xs text-muted-foreground">Best: {bestSeason}</span>
        </div>
      </div>
    </div>
  );
};

export default TrekCard;
