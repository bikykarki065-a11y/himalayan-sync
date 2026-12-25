import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

interface FAQItem {
  q: string;
  a: ReactNode;
}

const faqs: FAQItem[] = [
  {
    q: "How fit do I need to be for a Himalayan trek?",
    a: "Most teahouse treks (Everest Base Camp, Annapurna Circuit) require moderate cardiovascular fitness — being comfortable walking 5–7 hours a day with a daypack. We recommend 8–12 weeks of hill walking and stair training beforehand. Our team grades every trip Easy → Challenging so you can match your level.",
  },
  {
    q: "What is the booking and cancellation policy?",
    a: (
      <div className="space-y-3 font-body text-sm leading-relaxed text-muted-foreground">
        <p>A deposit is required to confirm your booking.</p>
        <p>
          <strong className="text-foreground">For Nepal trips:</strong> A 20% non-refundable deposit is required at the time of booking. If you cancel 20 days or more before departure, 20% of the total trip cost will be retained and the remaining amount will be refunded. Cancellations made less than 20 days before departure are fully non-refundable.
        </p>
        <p>
          <strong className="text-foreground">For Bhutan &amp; Tibet trips:</strong> A 30% non-refundable deposit is required at the time of booking. If you cancel 30 days or more before departure, 30% of the total trip cost will be retained and the remaining amount will be refunded. Cancellations made less than 30 days before departure are fully non-refundable.
        </p>
        <p className="pt-1">
          For complete information on booking, cancellation, refunds, and rescheduling, please see our{" "}
          <Link to="/privacy-policy" className="font-semibold text-primary underline hover:text-accent transition-colors">
            Privacy Policy
          </Link>
          ,{" "}
          <Link to="/terms-and-conditions" className="font-semibold text-primary underline hover:text-accent transition-colors">
            Terms and Conditions
          </Link>
          , and{" "}
          <Link to="/liability-waiver" className="font-semibold text-primary underline hover:text-accent transition-colors">
            Liability Waiver
          </Link>
          .
        </p>
      </div>
    ),
  },
  {
    q: "Do I need travel insurance?",
    a: "Yes — comprehensive travel insurance covering trekking up to your trip's max altitude AND emergency helicopter evacuation is mandatory. We will request your policy number before departure.",
  },
  {
    q: "What about altitude sickness?",
    a: "Every itinerary is built with conservative acclimatisation days. Guides carry an oxymeter, first-aid kit, and are trained in AMS protocols. We can also arrange Diamox prescriptions and supplemental oxygen on request.",
  },
  {
    q: "Are flights, visas and permits included?",
    a: "International flights and the Nepal visa-on-arrival fee are not included. All domestic flights inside the itinerary, TIMS card, conservation entry fees and trekking permits ARE included in your trip price.",
  },
  {
    q: "Can the itinerary be customised?",
    a: "Absolutely. Every itinerary on this site is a starting point. Tell us your dates, group size, pace and budget and we'll tailor a private departure — from teahouse standard to fully-supported luxury.",
  },
];

const FAQSection = () => {
  return (
    <section className="py-20 lg:py-28 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="font-body text-sm uppercase tracking-[0.3em] text-accent font-medium mb-4">
              Frequently Asked
            </p>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
              Questions, answered.
            </h2>
            <p className="font-body text-muted-foreground leading-relaxed">
              Everything you need to know before booking your Himalayan adventure. Still curious? Our team is one
              message away.
            </p>
            <div className="hidden lg:flex items-center gap-3 mt-8 text-muted-foreground">
              <HelpCircle className="h-5 w-5 text-accent" />
              <span className="font-body text-sm">Avg. reply time: under 2 hours</span>
            </div>
          </div>

          <div className="lg:col-span-8">
            <Accordion type="single" collapsible className="w-full space-y-3">
              {faqs.map((f, i) => (
                <AccordionItem
                  key={i}
                  value={`faq-${i}`}
                  className="border border-border rounded-xl bg-card px-5 [&[data-state=open]]:border-accent/40"
                >
                  <AccordionTrigger className="hover:no-underline font-display text-base md:text-lg font-semibold text-left">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground font-body leading-relaxed">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
