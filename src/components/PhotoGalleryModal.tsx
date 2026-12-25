import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, ChevronLeft, ChevronRight, Play, Pause, LayoutGrid, Search,
  Image as ImageIcon, Mountain, Sparkles, SlidersHorizontal
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export interface GalleryPhoto {
  id?: string;
  image_url: string;
  caption?: string | null;
  title?: string;
  tags?: string[];
  sort_order?: number;
}

interface PhotoGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  photos: GalleryPhoto[];
  initialIndex?: number;
  trekTitle?: string;
}

export const PhotoGalleryModal: React.FC<PhotoGalleryModalProps> = ({
  isOpen,
  onClose,
  photos,
  initialIndex = 0,
  trekTitle = "Himalayan Expedition",
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Sync initialIndex when modal opens or initialIndex changes
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(Math.max(0, Math.min(initialIndex, photos.length - 1)));
      setIsAutoPlay(false);
      setSearchQuery("");
      setIsSearchOpen(false);
    }
  }, [isOpen, initialIndex, photos.length]);

  // Lock background scroll when modal is open
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  // Dynamic search filtering by caption, title, or tags
  const filteredPhotos = useMemo(() => {
    if (!searchQuery.trim()) return photos;
    const q = searchQuery.toLowerCase().trim();
    return photos.filter((p) => {
      const matchCaption = p.caption?.toLowerCase().includes(q);
      const matchTitle = p.title?.toLowerCase().includes(q);
      const matchTags = p.tags?.some((t) => t.toLowerCase().includes(q));
      return matchCaption || matchTitle || matchTags;
    });
  }, [photos, searchQuery]);

  // Ensure currentIndex stays within bounds of filtered list
  useEffect(() => {
    if (currentIndex >= filteredPhotos.length) {
      setCurrentIndex(Math.max(0, filteredPhotos.length - 1));
    }
  }, [filteredPhotos.length, currentIndex]);

  // Slideshow auto-play timer (advances every 3.5 seconds)
  useEffect(() => {
    if (!isOpen || !isAutoPlay || filteredPhotos.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % filteredPhotos.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [isOpen, isAutoPlay, filteredPhotos.length]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === " " && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        setIsAutoPlay((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filteredPhotos.length, onClose]);

  // Focus search input when toggled open
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [isSearchOpen]);

  const handleNext = () => {
    if (!filteredPhotos.length) return;
    setCurrentIndex((prev) => (prev + 1) % filteredPhotos.length);
  };

  const handlePrev = () => {
    if (!filteredPhotos.length) return;
    setCurrentIndex((prev) => (prev - 1 + filteredPhotos.length) % filteredPhotos.length);
  };

  if (!isOpen) return null;

  const currentPhoto = filteredPhotos[currentIndex] || photos[0];
  const totalCount = filteredPhotos.length;
  const currentCaption = currentPhoto?.caption || currentPhoto?.title || `${trekTitle} — Expedition View ${currentIndex + 1}`;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-xl flex flex-col select-none overflow-hidden"
      >
        {/* ═══════════════════ TOP HEADER CONTROLS ═══════════════════ */}
        <header className="h-16 px-4 sm:px-6 flex items-center justify-between border-b border-white/10 bg-slate-950/80 z-20 shrink-0">
          {/* Left: Photo Counter */}
          <div className="flex items-center gap-3">
            <div className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm font-mono font-bold text-white tracking-wider flex items-center gap-1.5">
              <ImageIcon className="h-3.5 w-3.5 text-amber-400" />
              <span>{totalCount > 0 ? currentIndex + 1 : 0}</span>
              <span className="text-white/40">/</span>
              <span>{totalCount}</span>
            </div>
            <span className="hidden md:inline-block text-xs text-white/60 font-medium truncate max-w-[280px]">
              {trekTitle}
            </span>
          </div>

          {/* Right: Controls (Search, AutoPlay, Grid Toggle, Close) */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Search Input / Toggle */}
            <div className="relative flex items-center">
              {isSearchOpen ? (
                <div className="flex items-center bg-white/10 border border-white/20 rounded-lg px-2.5 py-1 text-white text-xs w-48 sm:w-64 transition-all">
                  <Search className="h-3.5 w-3.5 text-white/60 mr-2 shrink-0" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentIndex(0);
                    }}
                    placeholder="Search photos…"
                    className="bg-transparent border-0 outline-none text-white text-xs placeholder:text-white/40 w-full"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="text-white/60 hover:text-white ml-1"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setIsSearchOpen(false);
                      setSearchQuery("");
                    }}
                    className="text-white/40 hover:text-white ml-1.5 pl-1.5 border-l border-white/20"
                    title="Close search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                  title="Search photos"
                >
                  <Search className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Slideshow Auto-Play Button */}
            <button
              type="button"
              onClick={() => setIsAutoPlay((prev) => !prev)}
              className={`p-2 rounded-lg transition-all flex items-center gap-1.5 text-xs font-semibold ${
                isAutoPlay
                  ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              }`}
              title={isAutoPlay ? "Pause Slideshow" : "Start Slideshow (3.5s)"}
            >
              {isAutoPlay ? (
                <>
                  <Pause className="h-4 w-4" />
                  <span className="hidden sm:inline">Playing</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span className="hidden sm:inline">Slideshow</span>
                </>
              )}
            </button>

            {/* Grid Toggle Button */}
            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className={`p-2 rounded-lg transition-colors ${
                isSidebarOpen
                  ? "bg-blue-600 text-white"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              }`}
              title={isSidebarOpen ? "Hide Thumbnails" : "Show All Thumbnails"}
            >
              <LayoutGrid className="h-5 w-5" />
            </button>

            {/* Close Modal Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 ml-1 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors"
              title="Close gallery (Esc)"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </header>

        {/* ═══════════════════ MAIN CONTENT BODY ═══════════════════ */}
        <div className="flex-1 relative flex overflow-hidden">
          {/* Main Display Stage */}
          <main className="flex-1 relative flex items-center justify-center p-4 sm:p-8 overflow-hidden">
            {totalCount === 0 ? (
              <div className="text-center text-white/60 p-8">
                <ImageIcon className="h-12 w-12 mx-auto mb-3 opacity-40" />
                <p className="text-base font-semibold">No photos found matching "{searchQuery}"</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchQuery("")}
                  className="mt-4 text-xs border-white/20 text-white hover:bg-white/10"
                >
                  Clear search filter
                </Button>
              </div>
            ) : (
              <>
                {/* Previous Button */}
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-3 sm:left-6 z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white flex items-center justify-center backdrop-blur-md border border-white/15 shadow-xl transition-all hover:scale-105 active:scale-95"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>

                {/* Main High-Res Image Display */}
                <div className="relative w-full h-full flex items-center justify-center max-w-6xl max-h-[82vh]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentPhoto?.image_url || currentIndex}
                      src={currentPhoto?.image_url}
                      alt={currentCaption}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.02 }}
                      transition={{ duration: 0.25 }}
                      className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
                    />
                  </AnimatePresence>
                </div>

                {/* Next Button */}
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-3 sm:right-6 z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-slate-900/60 hover:bg-slate-900 text-white flex items-center justify-center backdrop-blur-md border border-white/15 shadow-xl transition-all hover:scale-105 active:scale-95"
                  aria-label="Next photo"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>

                {/* Caption Bar Overlay at Bottom */}
                <div className="absolute bottom-4 left-4 right-4 sm:left-12 sm:right-12 max-w-3xl mx-auto z-10">
                  <div className="bg-slate-950/80 backdrop-blur-md border border-white/15 rounded-xl px-5 py-3 text-center shadow-xl">
                    <p className="text-white font-medium text-sm sm:text-base leading-snug">
                      {currentCaption}
                    </p>
                    <div className="flex items-center justify-center gap-3 mt-1.5 text-[11px] text-white/60">
                      <span>Photo {currentIndex + 1} of {totalCount}</span>
                      <span>•</span>
                      <span>Himalayan Sync Official Expedition Archives</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </main>

          {/* ═══════════════════ RIGHT-HAND THUMBNAIL GRID SIDEBAR ═══════════════════ */}
          <AnimatePresence>
            {isSidebarOpen && (
              <motion.aside
                initial={{ x: "100%", opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: "100%", opacity: 0 }}
                transition={{ duration: 0.28, ease: "easeInOut" }}
                className="w-72 sm:w-80 md:w-96 border-l border-white/10 bg-slate-950/95 backdrop-blur-2xl flex flex-col z-20 shrink-0 h-full"
              >
                {/* Sidebar Header */}
                <div className="p-4 border-b border-white/10 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <LayoutGrid className="h-4 w-4 text-amber-400" />
                    <h3 className="text-sm font-bold text-white">All Photos</h3>
                    <Badge variant="secondary" className="bg-white/10 text-white text-[10px] px-2 py-0.5">
                      {totalCount}
                    </Badge>
                  </div>
                  {/* Dedicated Close Button for sidebar */}
                  <button
                    type="button"
                    onClick={() => setIsSidebarOpen(false)}
                    className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                    title="Close thumbnail grid"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Vertical Scrollable Thumbnail Grid */}
                <div className="flex-1 p-3 overflow-y-auto overscroll-contain">
                  <div className="grid grid-cols-2 gap-2">
                    {filteredPhotos.map((photo, idx) => {
                      const isActive = idx === currentIndex;
                      return (
                        <button
                          key={photo.id || photo.image_url || idx}
                          type="button"
                          onClick={() => setCurrentIndex(idx)}
                          className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all group ${
                            isActive
                              ? "border-amber-400 ring-2 ring-amber-400/50 scale-[1.02] shadow-lg"
                              : "border-transparent opacity-70 hover:opacity-100 hover:border-white/40"
                          }`}
                        >
                          <img
                            src={photo.image_url}
                            alt={photo.caption || `Thumbnail ${idx + 1}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-1.5">
                            <span className="text-[10px] text-white font-medium truncate">
                              {photo.caption || `Photo ${idx + 1}`}
                            </span>
                          </div>
                          {isActive && (
                            <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 shadow" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PhotoGalleryModal;
