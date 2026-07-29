import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Phone, Mail } from "lucide-react";
import BookingModal from "@/components/BookingModal";

const CTASection = () => {
  const [bookingOpen, setBookingOpen] = useState(false);

  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="relative bg-primary rounded-3xl overflow-hidden p-12 md:p-20 text-center">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-accent/10" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-accent/5" />

          <div className="relative z-10 max-w-3xl mx-auto">
            <p className="font-body text-sm uppercase tracking-[0.3em] text-accent font-medium mb-4">
              Begin Your Journey
            </p>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6">
              Ready to Trek the
              <br />
              <span className="italic font-medium">Himalayas?</span>
            </h2>
            <p className="font-body text-lg text-primary-foreground/80 mb-10 max-w-xl mx-auto">
              Whether you're a first-timer or a seasoned trekker, we'll craft the perfect
              Himalayan adventure for you. No crowds. No compromises. Just mountains.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
              <Button
                onClick={() => setBookingOpen(true)}
                className="bg-accent text-accent-foreground hover:bg-accent/90 font-body text-base px-8 py-6 rounded-full shadow-elevated"
              >
                Book Your Trek Now
              </Button>
              <Button
                variant="outline"
                className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 font-body text-base px-8 py-6 rounded-full"
              >
                Download Brochure
              </Button>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 justify-center text-primary-foreground/70 font-body text-sm">
              <a href="tel:+9779808775138" className="flex items-center gap-2 hover:text-accent transition-colors justify-center">
                <Phone className="h-4 w-4" />
                +977 980-8775138
              </a>
              <a href="mailto:himalayansynctreks@gmail.com" className="flex items-center gap-2 hover:text-accent transition-colors justify-center">
                <Mail className="h-4 w-4" />
                himalayansynctreks@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>

      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
    </section>
  );
};

export default CTASection;
