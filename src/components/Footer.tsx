import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MapPin, Phone, Mail, LockKeyhole, Clock, MessageCircle, Facebook, Instagram, Youtube, Twitter, Linkedin, Music2, Pin, AtSign } from "lucide-react";
import { useConfigMap } from "@/hooks/useSiteConfig";
import { useSocialLinks } from "@/hooks/useSocialLinks";
import { useFooterLinks } from "@/hooks/useSiteContent";
import SocialIcon from "@/components/SocialIcon";
import LegalModal from "@/components/LegalModal";
import RecommendedTrips from "@/components/RecommendedTrips";
import logoAsset from "@/assets/logo.jpg.asset.json";

const Footer = () => {
  const { config } = useConfigMap();
  const { links: socialLinks } = useSocialLinks();
  const { data: quickLinks = [] } = useFooterLinks();
  const location = useLocation();
  const [legalOpen, setLegalOpen] = useState(false);

  const primaryPhone = config["contact_primary_phone"] || "9808775138";
  const supportPhone = config["contact_support_phone"] || "9700980135";
  const email = config["contact_email"] || "himalayansynctreks@gmail.com";
  const address = config["contact_address"] || "Thamel, Kathmandu\nNepal 44600";

  const socialButtons = [
    { icon: Facebook, label: "Facebook", href: "#", color: "bg-[#1877F2]" },
    { icon: Instagram, label: "Instagram", href: "#", color: "bg-gradient-to-tr from-[#feda75] via-[#fa7e1e] via-40% to-[#d62976]" },
    { icon: Youtube, label: "YouTube", href: "#", color: "bg-[#FF0000]" },
    { icon: Music2, label: "TikTok", href: "#", color: "bg-black border border-white/20" },
    { icon: Twitter, label: "X", href: "#", color: "bg-black border border-white/20" },
    { icon: Linkedin, label: "LinkedIn", href: "#", color: "bg-[#0A66C2]" },
    { icon: Pin, label: "Pinterest", href: "#", color: "bg-[#E60023]" },
    { icon: AtSign, label: "Threads", href: "#", color: "bg-black border border-white/20" },
  ];

  return (
    <>
      <LegalModal isOpen={legalOpen} onClose={() => setLegalOpen(false)} />
      {location.pathname !== "/" && <RecommendedTrips />}
      <footer className="bg-foreground text-primary-foreground">

        {/* Recommended on & Follow us — full-width band above footer link grid */}
        <div className="border-b border-primary-foreground/10">
          <div className="container mx-auto px-5 sm:px-6 lg:px-8 py-6 md:py-7">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              {/* Recommended on */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                <span className="font-body text-[10px] uppercase tracking-widest text-primary-foreground/50 shrink-0">
                  Recommended on:
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href="https://www.tripadvisor.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Tripadvisor"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#00AF87]/15 text-[#00AF87] hover:bg-[#00AF87]/25 transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/><circle cx="9" cy="9" r="1.5"/><circle cx="15" cy="9" r="1.5"/><path d="M12 17c2.5 0 4.5-1.8 4.9-4.2H7.1C7.5 15.2 9.5 17 12 17z"/></svg>
                    <span className="font-display text-xs font-semibold">Tripadvisor</span>
                  </a>
                  <a
                    href="https://www.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Google"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-primary-foreground hover:bg-white/15 transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true"><path fill="#EA4335" d="M12 5.04c2.55 0 4.81.98 6.55 2.55l4.9-4.9C20.79 1.03 16.74-1 12-1 5.22-1 0 4.2 0 11s5.22 12 12 12c4.74 0 8.79-2.03 11.45-5.41l-4.9-4.9C16.81 14.98 14.55 15.96 12 15.96c-4.39 0-8-3.57-8-7.96s3.61-7.96 8-7.96z"/></svg>
                    <span className="font-display text-xs font-semibold">Google</span>
                  </a>
                  <a
                    href="https://www.bookmundi.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Bookmundi"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FF6B00]/15 text-[#FF6B00] hover:bg-[#FF6B00]/25 transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true"><path d="M4 4h16v16H4V4zm2 2v12h12V6H6zm2 2h8v2H8V8zm0 4h5v2H8v-2z"/></svg>
                    <span className="font-display text-xs font-semibold">Bookmundi</span>
                  </a>
                </div>
              </div>

              {/* Follow us */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                <span className="font-body text-[10px] uppercase tracking-widest text-primary-foreground/50 shrink-0">
                  Follow us:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {socialButtons.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      title={social.label}
                      className={`h-9 w-9 rounded-full flex items-center justify-center text-white shadow-sm transition-transform duration-200 hover:scale-110 ${social.color}`}
                    >
                      <social.icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main multi-column link grid */}
        <div className="container mx-auto px-5 sm:px-6 lg:px-8 py-10 md:py-14 lg:py-20">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 md:gap-8 lg:gap-10">
            {/* Brand overview — spans wider on desktop */}
            <div className="col-span-2 md:col-span-3 lg:col-span-2">
              <div className="mb-5">
                <img
                  src={logoAsset.url}
                  alt="Himalayan Sync — Journeys That Stay With You"
                  onError={(e) => {
                    const t = e.currentTarget;
                    t.style.display = "none";
                    const fallback = t.nextElementSibling as HTMLElement | null;
                    if (fallback) fallback.style.display = "flex";
                  }}
                  className="h-16 md:h-20 w-auto object-contain max-w-full mb-4 rounded-lg bg-white/95 p-1.5 shadow-sm"
                />
                <div
                  style={{ display: "none" }}
                  className="h-16 md:h-20 w-40 items-center justify-center rounded-lg bg-white/95 text-slate-900 font-display font-bold text-sm px-3 mb-4 shadow-sm"
                >
                  Himalayan Sync
                </div>
              </div>
              <p className="font-body text-sm text-primary-foreground/70 leading-relaxed mb-5 max-w-sm">
                Connecting souls with the Himalayas since 2013. TAAN &amp; NMA licensed operator committed to sustainable, authentic mountain experiences.
              </p>
              <div className="flex flex-wrap gap-2.5">
                {socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.platform_name}
                    title={link.platform_name}
                    className="p-2 rounded-full border border-primary-foreground/20 text-primary-foreground/60 hover:text-accent hover:border-accent transition-colors"
                  >
                    <SocialIcon name={link.icon_name} className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-display text-sm md:text-base font-semibold mb-4 md:mb-5">Quick Links</h4>
              <ul className="space-y-2.5">
                {(quickLinks.length > 0 ? quickLinks.map((l) => ({ label: l.label, href: l.url_route })) : [
                  { label: "Home", href: "/" },
                  { label: "Treks", href: "/treks" },
                  { label: "Destinations", href: "/destinations" },
                  { label: "About", href: "/about" },
                  { label: "Contact", href: "/contact" },
                ]).map((item) => (
                  <li key={item.label}>
                    {item.href.startsWith("http") ? (
                      <a href={item.href} target="_blank" rel="noopener noreferrer" className="font-body text-sm text-primary-foreground/60 hover:text-accent transition-colors">{item.label}</a>
                    ) : (
                      <Link to={item.href} className="font-body text-sm text-primary-foreground/60 hover:text-accent transition-colors">{item.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Popular Treks */}
            <div>
              <h4 className="font-display text-sm md:text-base font-semibold mb-4 md:mb-5">Popular Treks</h4>
              <ul className="space-y-2.5">
                {[
                  { label: "Everest Base Camp", href: "/treks/everest-base-camp" },
                  { label: "Annapurna Circuit", href: "/treks/annapurna-circuit" },
                  { label: "Langtang Valley", href: "/treks/langtang-valley" },
                  { label: "Manaslu Circuit", href: "/treks/manaslu-circuit" },
                  { label: "Upper Mustang", href: "/treks/upper-mustang" },
                  { label: "Mardi Himal", href: "/treks/mardi-himal" },
                ].map((item) => (
                  <li key={item.label}>
                    <Link to={item.href} className="font-body text-sm text-primary-foreground/60 hover:text-accent transition-colors">{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Activities & Tours */}
            <div>
              <h4 className="font-display text-sm md:text-base font-semibold mb-4 md:mb-5">Activities</h4>
              <ul className="space-y-2.5">
                {[
                  { label: "Peak Climbing", href: "/peak-climbing" },
                  { label: "Cultural Tours", href: "/cultural-tours" },
                  { label: "Rafting", href: "/treks" },
                  { label: "Bhutan Tours", href: "/destinations" },
                  { label: "Tibet Tours", href: "/destinations" },
                  { label: "Gallery", href: "/gallery" },
                ].map((item) => (
                  <li key={item.label}>
                    <Link to={item.href} className="font-body text-sm text-primary-foreground/60 hover:text-accent transition-colors">{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Head Office */}
            <div>
              <h4 className="font-display text-sm md:text-base font-semibold mb-4 md:mb-5">Head Office</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                  <span className="font-body text-sm text-primary-foreground/70 whitespace-pre-line">{address}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                  <div className="flex flex-col min-w-0">
                    <a href={`tel:+977${primaryPhone}`} className="font-body text-sm text-primary-foreground/70 hover:text-accent transition-colors break-all">+977 {primaryPhone}</a>
                    <a href={`tel:+977${supportPhone}`} className="font-body text-sm text-primary-foreground/70 hover:text-accent transition-colors break-all">+977 {supportPhone}</a>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                  <a href={`mailto:${email}`} className="font-body text-sm text-primary-foreground/70 hover:text-accent transition-colors break-all">{email}</a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                  <span className="font-body text-sm text-primary-foreground/70">10 AM – 6 PM (NPT)</span>
                </li>
              </ul>
              <a
                href={`https://wa.me/977${primaryPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-4 bg-[#25D366] text-white font-body text-xs font-semibold px-4 py-2 rounded-full hover:bg-[#20bd5a] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Us
              </a>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-5 sm:px-6 lg:px-8 pt-6 pb-10 md:pt-8 md:pb-14">
          <div className="pt-5 md:pt-6 border-t border-primary-foreground/10 flex flex-col md:flex-row justify-between items-center gap-3 md:gap-4 text-center md:text-left">
            <p className="font-body text-xs text-primary-foreground/50">© 2026 Himalayan Sync Treks. All rights reserved. Licensed by TAAN &amp; NMA.</p>
            <div className="flex items-center gap-5 md:gap-6">
              <button onClick={() => setLegalOpen(true)} className="font-body text-xs text-primary-foreground/50 hover:text-accent transition-colors cursor-pointer">Privacy Policy</button>
              <button onClick={() => setLegalOpen(true)} className="font-body text-xs text-primary-foreground/50 hover:text-accent transition-colors cursor-pointer">Terms of Service</button>
              <Link to="/admin/login" className="font-body text-[10px] text-primary-foreground/20 hover:text-primary-foreground/40 transition-colors">
                <LockKeyhole className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
