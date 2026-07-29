import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Clock, MessageCircle, Send, ChevronRight, Mountain } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import WhatsAppButton from "@/components/WhatsAppButton";
import SocialFollowSection from "@/components/SocialFollowSection";
import BookingModal from "@/components/BookingModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const contactInfo = [
  { icon: MapPin, label: "Visit Us", value: "Thamel, Kathmandu, Nepal 44600", href: "https://maps.google.com/?q=Thamel+Kathmandu+Nepal" },
  { icon: Phone, label: "Call Us (Sales)", value: "+977 980-8775138", href: "tel:+9779808775138" },
  { icon: Phone, label: "Call Us (Support)", value: "+977 970-0980135", href: "tel:+9779700980135" },
  { icon: Mail, label: "Email Us", value: "himalayansynctreks@gmail.com", href: "mailto:himalayansynctreks@gmail.com" },
  { icon: Mail, label: "Email (Director)", value: "himalayantigershankar@gmail.com", href: "mailto:himalayantigershankar@gmail.com" },
];

const Contact = () => {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast({ title: "Please fill in required fields", variant: "destructive" });
      return;
    }

    setSubmitting(true);

    const whatsappMsg = [
      `📩 *New Inquiry from Website*`,
      ``,
      `*Name:* ${form.name.trim()}`,
      `*Email:* ${form.email.trim()}`,
      form.phone ? `*Phone:* ${form.phone.trim()}` : "",
      form.subject ? `*Subject:* ${form.subject.trim()}` : "",
      ``,
      `*Message:*`,
      form.message.trim(),
    ]
      .filter(Boolean)
      .join("\n");

    const encoded = encodeURIComponent(whatsappMsg);
    window.open(`https://wa.me/9779808775138?text=${encoded}`, "_blank");

    toast({ title: "Opening WhatsApp with your inquiry details..." });
    setSubmitting(false);
    setForm({ name: "", email: "", phone: "", subject: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 bg-foreground overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-primary rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent rounded-full blur-[120px]" />
        </div>
        <div className="container mx-auto px-6 lg:px-8 relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="font-body text-xs uppercase tracking-[0.3em] text-accent mb-4 block">Get in Touch</span>
            <h1 className="font-display text-5xl md:text-7xl font-bold text-primary-foreground mb-6">
              Contact Us
            </h1>
            <p className="font-body text-lg text-primary-foreground/70 max-w-2xl mx-auto">
              Have questions about your next Himalayan adventure? We'd love to hear from you.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Quick Contact Cards */}
      <section className="relative z-10 -mt-12">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {contactInfo.map((item, i) => (
              <motion.div
                key={item.label}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="block bg-card rounded-xl p-6 shadow-card hover:shadow-elevated border border-border hover:border-primary/30 transition-all duration-300 group"
                  >
                    <item.icon className="h-6 w-6 text-primary mb-3 group-hover:text-accent transition-colors" />
                    <p className="font-body text-xs uppercase tracking-wider text-muted-foreground mb-1">{item.label}</p>
                    <p className="font-body text-sm font-semibold text-foreground">{item.value}</p>
                  </a>
                ) : (
                  <div className="bg-card rounded-xl p-6 shadow-card border border-border">
                    <item.icon className="h-6 w-6 text-primary mb-3" />
                    <p className="font-body text-xs uppercase tracking-wider text-muted-foreground mb-1">{item.label}</p>
                    <p className="font-body text-sm font-semibold text-foreground">{item.value}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content: Form + Map */}
      <section className="py-24 lg:py-32">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-12">
            {/* Form */}
            <motion.div
              className="lg:col-span-3"
              custom={0}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <span className="font-body text-xs uppercase tracking-[0.3em] text-accent mb-3 block">Send a Message</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
                Plan Your <span className="text-primary">Adventure</span>
              </h2>
              <p className="font-body text-muted-foreground mb-8">
                Fill out the form below and we'll get back to you within 24 hours.
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="font-body text-sm text-foreground">Full Name *</Label>
                    <Input id="name" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" maxLength={100} className="rounded-xl bg-muted/50 border-border focus:border-primary h-12" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="font-body text-sm text-foreground">Email Address *</Label>
                    <Input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="john@example.com" maxLength={255} className="rounded-xl bg-muted/50 border-border focus:border-primary h-12" required />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="font-body text-sm text-foreground">Phone Number</Label>
                    <Input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+1 234 567 8900" maxLength={20} className="rounded-xl bg-muted/50 border-border focus:border-primary h-12" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject" className="font-body text-sm text-foreground">Subject</Label>
                    <Input id="subject" name="subject" value={form.subject} onChange={handleChange} placeholder="Trek Inquiry" maxLength={200} className="rounded-xl bg-muted/50 border-border focus:border-primary h-12" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="message" className="font-body text-sm text-foreground">Your Message *</Label>
                  <Textarea id="message" name="message" value={form.message} onChange={handleChange} placeholder="Tell us about your dream trek..." maxLength={2000} rows={6} className="rounded-xl bg-muted/50 border-border focus:border-primary resize-none" required />
                </div>
                <Button type="submit" disabled={submitting} className="bg-accent text-accent-foreground hover:bg-accent/90 font-body text-base px-10 py-6 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] w-full sm:w-auto">
                  <Send className="mr-2 h-4 w-4" />
                  {submitting ? "Sending..." : "Send via WhatsApp"}
                </Button>
              </form>
            </motion.div>

            {/* Sidebar */}
            <motion.div className="lg:col-span-2 space-y-8" custom={2} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <div className="rounded-2xl overflow-hidden shadow-card border border-border h-[350px]">
                <iframe
                  title="Himalayan Sync Treks Office Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3532.2!2d85.3096!3d27.7153!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39eb18fcb77fd4bd%3A0x58099b1deffed1e4!2sThamel%2C%20Kathmandu%2044600%2C%20Nepal!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus"
                  width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="bg-card rounded-2xl p-8 shadow-card border border-border">
                <h3 className="font-display text-xl font-bold text-foreground mb-6">Reach Us Directly</h3>
                <div className="space-y-4">
                  <a href="https://wa.me/9779808775138?text=Hi!%20I'm%20interested%20in%20trekking%20with%20Himalayan%20Sync%20Treks." target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/20 transition-colors group">
                    <div className="w-12 h-12 rounded-full bg-[#25D366] flex items-center justify-center shrink-0">
                      <MessageCircle className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="font-body text-sm font-semibold text-foreground">WhatsApp (Sales)</p>
                      <p className="font-body text-xs text-muted-foreground">+977 980-8775138</p>
                    </div>
                    <ChevronRight className="h-4 w-4 ml-auto text-muted-foreground group-hover:text-foreground transition-colors" />
                  </a>

                  <a href="https://wa.me/9779700980135?text=Hi!%20I%20need%20some%20information." target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/20 transition-colors group">
                    <div className="w-12 h-12 rounded-full bg-[#25D366] flex items-center justify-center shrink-0">
                      <MessageCircle className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="font-body text-sm font-semibold text-foreground">WhatsApp (Support)</p>
                      <p className="font-body text-xs text-muted-foreground">+977 970-0980135</p>
                    </div>
                    <ChevronRight className="h-4 w-4 ml-auto text-muted-foreground group-hover:text-foreground transition-colors" />
                  </a>

                  <a href="mailto:himalayansynctreks@gmail.com" className="flex items-center gap-4 p-4 rounded-xl bg-primary/5 hover:bg-primary/10 border border-primary/10 transition-colors group">
                    <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <Mail className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="font-body text-sm font-semibold text-foreground">Email</p>
                      <p className="font-body text-xs text-muted-foreground">himalayansynctreks@gmail.com</p>
                    </div>
                    <ChevronRight className="h-4 w-4 ml-auto text-muted-foreground group-hover:text-foreground transition-colors" />
                  </a>

                  <a href="tel:+9779808775138" className="flex items-center gap-4 p-4 rounded-xl bg-accent/5 hover:bg-accent/10 border border-accent/10 transition-colors group">
                    <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center shrink-0">
                      <Phone className="h-5 w-5 text-accent-foreground" />
                    </div>
                    <div>
                      <p className="font-body text-sm font-semibold text-foreground">Phone</p>
                      <p className="font-body text-xs text-muted-foreground">+977 980-8775138</p>
                    </div>
                    <ChevronRight className="h-4 w-4 ml-auto text-muted-foreground group-hover:text-foreground transition-colors" />
                  </a>
                </div>
              </div>

              <div className="bg-primary rounded-2xl p-8 text-center">
                <Mountain className="h-8 w-8 text-primary-foreground mx-auto mb-4" />
                <h3 className="font-display text-xl font-bold text-primary-foreground mb-2">Ready to Book?</h3>
                <p className="font-body text-sm text-primary-foreground/80 mb-6">Skip the form — book your trek directly.</p>
                <Button onClick={() => setBookingOpen(true)} className="bg-accent text-accent-foreground hover:bg-accent/90 font-body px-8 py-5 rounded-full w-full">
                  Book Now
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <SocialFollowSection />

      <Newsletter />
      <Footer />
      <WhatsAppButton />
      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
    </div>
  );
};

export default Contact;
