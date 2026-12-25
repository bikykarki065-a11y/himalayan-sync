import React, { useState, useEffect } from 'react';
import { ImageIcon } from 'lucide-react';

export const HIMALAYAN_TERTIARY_STOCK = [
  "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
];

interface TrekHeroGalleryProps {
  images: string[];
  secondaryImages?: string[];
  onPhotoClick?: (index: number) => void;
  onViewAllPhotos?: () => void;
}

export const TrekHeroGallery: React.FC<TrekHeroGalleryProps> = ({
  images,
  secondaryImages = [],
  onPhotoClick,
  onViewAllPhotos,
}) => {
  const getFallback = (slotIndex: number) => {
    if (secondaryImages[slotIndex]) return secondaryImages[slotIndex];
    return HIMALAYAN_TERTIARY_STOCK[slotIndex % HIMALAYAN_TERTIARY_STOCK.length];
  };

  const heroThumbnail = images?.[0] || getFallback(0);
  const gridImages = [1, 2, 3, 4].map((idx) => images?.[idx] || getFallback(idx));

  const [mainImgSrc, setMainImgSrc] = useState<string>(heroThumbnail);

  useEffect(() => {
    setMainImgSrc(heroThumbnail);
  }, [heroThumbnail]);

  const handleTrigger = (index: number) => {
    if (onPhotoClick) {
      onPhotoClick(index);
    } else if (onViewAllPhotos) {
      onViewAllPhotos();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      {/* 
        Single horizontal component with uniform height (h-[340px] sm:h-[420px] md:h-[480px])
        Matching Ace the Himalaya 1-large-left (50% width), 4-small-right (50% width 2x2 grid)
      */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 h-[340px] sm:h-[420px] md:h-[480px] w-full max-w-full overflow-hidden rounded-2xl md:rounded-3xl relative">
        
        {/* Left Side: Featured Main Photo Card (images[0]) */}
        <div
          onClick={() => handleTrigger(0)}
          className="relative h-full w-full overflow-hidden rounded-xl md:rounded-2xl bg-slate-100 cursor-pointer group"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") handleTrigger(0); }}
          aria-label="View main photo in lightbox"
        >
          <img
            src={mainImgSrc}
            alt="Main Trek Featured Thumbnail"
            onError={() => {
              const fallback = getFallback(0);
              if (mainImgSrc !== fallback) {
                setMainImgSrc(fallback);
              }
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300" />
        </div>

        {/* Right Side: 2x2 Image Grid (images[1] through images[4]) */}
        <div className="grid grid-cols-2 grid-rows-2 gap-3 h-full w-full relative">
          {gridImages.map((img, index) => {
            const slot = index + 1;
            const isLast = index === 3;
            return (
              <div
                key={index}
                onClick={() => handleTrigger(slot)}
                className="relative w-full h-full overflow-hidden rounded-xl bg-slate-100 cursor-pointer group"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") handleTrigger(slot); }}
                aria-label={`View photo ${slot + 1} in lightbox`}
              >
                <img
                  src={img}
                  alt={`Trek gallery preview ${slot}`}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    const fallback = getFallback(slot);
                    if (target.src !== fallback) {
                      target.src = fallback;
                    }
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors duration-300" />
                
                {/* Overlay Badge on the bottom-right photo (or index 1/3) */}
                {isLast && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTrigger(0);
                    }}
                    type="button"
                    className="absolute bottom-3 right-3 bg-slate-950/85 hover:bg-slate-950 text-white text-xs sm:text-sm font-bold px-3 py-1.5 rounded-lg flex items-center gap-2 backdrop-blur-md transition-all shadow-lg border border-white/20 z-10 hover:scale-105"
                  >
                    <ImageIcon className="w-4 h-4 text-amber-400" />
                    <span>See all photos</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};

export default TrekHeroGallery;
