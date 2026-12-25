import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote, MessageSquarePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTestimonials } from "@/hooks/useTestimonials";
import TestimonialCard from "@/components/TestimonialCard";
import ReviewForm from "@/components/ReviewForm";
import {
  Carousel, CarouselContent, CarouselItem, type CarouselApi,
} from "@/components/ui/carousel";
import { useEffect } from "react";

const Testimonials = () => {
  const { testimonials, loading } = useTestimonials({ onlyVerified: true });
  const [showForm, setShowForm] = useState(false);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
  }, [api]);

  return (
    <section id="testimonials" className="py-20 lg:py-32 bg-foreground relative overflow-hidden scroll-mt-24">
      <div className="absolute top-10 right-10 opacity-5 pointer-events-none">
        <Quote className="h-64 w-64 text-primary-foreground" />
      </div>

      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-12 lg:mb-16">
          <p className="font-body text-sm uppercase tracking-[0.3em] text-accent font-medium mb-4">
            Testimonials
          </p>
          <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">
            Stories from the Trail
          </h2>
          <p className="font-body text-base text-primary-foreground/60 max-w-2xl mx-auto">
            Real words from verified travelers who walked these trails with us.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : testimonials.length === 0 ? (
          <div
            className="max-w-md mx-auto text-center rounded-2xl border border-white/10 p-10"
            style={{ background: "rgba(255,255,255,0.04)" }}
          >
            <Quote className="h-10 w-10 text-accent/50 mx-auto mb-4" />
            <p className="font-display text-xl font-semibold text-primary-foreground mb-2">
              No reviews yet
            </p>
            <p className="font-body text-sm text-primary-foreground/60">
              Be the first to share your Himalayan adventure!
            </p>
          </div>
        ) : (
          <>
            {/* Desktop: 3-col grid */}
            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.slice(0, 6).map((t) => (
                <TestimonialCard key={t.id} testimonial={t} />
              ))}
            </div>

            {/* Mobile: swipeable carousel */}
            <div className="md:hidden">
              <Carousel setApi={setApi} opts={{ align: "start", loop: true }}>
                <CarouselContent>
                  {testimonials.map((t) => (
                    <CarouselItem key={t.id}>
                      <TestimonialCard testimonial={t} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
              <div className="flex items-center justify-center gap-3 mt-6">
                <button
                  onClick={() => api?.scrollPrev()}
                  className="p-2 rounded-full border border-white/20 text-primary-foreground/70 hover:text-accent hover:border-accent transition-colors"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex gap-1.5">
                  {testimonials.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => api?.scrollTo(i)}
                      className={`h-1.5 rounded-full transition-all ${
                        i === current ? "w-6 bg-accent" : "w-1.5 bg-white/30"
                      }`}
                      aria-label={`Go to testimonial ${i + 1}`}
                    />
                  ))}
                </div>
                <button
                  onClick={() => api?.scrollNext()}
                  className="p-2 rounded-full border border-white/20 text-primary-foreground/70 hover:text-accent hover:border-accent transition-colors"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}

        {/* Leave a review */}
        <div className="mt-12 lg:mt-16 max-w-2xl mx-auto">
          {!showForm ? (
            <div className="text-center">
              <Button
                onClick={() => setShowForm(true)}
                variant="outline"
                className="rounded-full border-accent/40 bg-accent/10 text-accent hover:bg-accent hover:text-accent-foreground gap-2 px-8 py-6"
              >
                <MessageSquarePlus className="h-4 w-4" />
                Leave a Review
              </Button>
            </div>
          ) : (
            <ReviewForm />
          )}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
