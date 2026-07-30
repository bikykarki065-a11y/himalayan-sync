export interface SocialDefault {
  label: string;
  icon: string;
  href: string;
  color: string;
}

/**
 * Official Himalayan Sync social profiles.
 * These are the fallbacks — matching rows in the `social_links` table
 * (managed at /admin/social) override the URL by platform name.
 */
export const SOCIAL_DEFAULTS: SocialDefault[] = [
  {
    label: "Facebook",
    icon: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61590630987555",
    color: "bg-[#1877F2]",
  },
  {
    label: "Facebook Group",
    icon: "Users",
    href: "https://www.facebook.com/profile.php?id=61590304723235",
    color: "bg-[#1877F2]/80",
  },
  {
    label: "Instagram",
    icon: "Instagram",
    href: "https://www.instagram.com/himalayansynctreks/",
    color: "bg-gradient-to-tr from-[#feda75] via-[#fa7e1e] via-40% to-[#d62976]",
  },
  {
    label: "TikTok",
    icon: "Music2",
    href: "https://www.tiktok.com/@himalayan.sync.tr",
    color: "bg-black border border-white/20",
  },
  {
    label: "Threads",
    icon: "AtSign",
    href: "https://www.threads.com/@himalayansynctreks?xmt=AQG0pD4bRkEuRTx2EigoSAHcAKBgMmZjvSsHK082UG3DI8M",
    color: "bg-black border border-white/20",
  },
  {
    label: "LinkedIn",
    icon: "Linkedin",
    href: "https://www.linkedin.com/in/himalayan-sync-treks-343aba413/",
    color: "bg-[#0A66C2]",
  },
  {
    label: "YouTube",
    icon: "Youtube",
    href: "https://www.youtube.com/@himalayansynctreks",
    color: "bg-[#FF0000]",
  },
  {
    label: "X",
    icon: "Twitter",
    href: "https://x.com/himalayansynctreks",
    color: "bg-black border border-white/20",
  },
  {
    label: "Pinterest",
    icon: "Image",
    href: "https://www.pinterest.com/himalayansynctreks/",
    color: "bg-[#E60023]",
  },
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

/** Merge DB-managed social links over the defaults, keyed by platform name. */
export const mergeSocialLinks = (
  dbLinks: { platform_name: string; url: string; icon_name: string }[] = [],
) => {
  const merged = SOCIAL_DEFAULTS.map((d) => {
    const match = dbLinks.find((l) => norm(l.platform_name ?? "") === norm(d.label));
    return match?.url ? { ...d, href: match.url, icon: match.icon_name || d.icon } : d;
  });
  // Append any custom platforms added in the admin dashboard
  dbLinks.forEach((l) => {
    if (!l?.url) return;
    if (SOCIAL_DEFAULTS.some((d) => norm(d.label) === norm(l.platform_name ?? ""))) return;
    merged.push({
      label: l.platform_name,
      icon: l.icon_name,
      href: l.url,
      color: "bg-white/10 border border-white/20",
    });
  });
  return merged;
};
