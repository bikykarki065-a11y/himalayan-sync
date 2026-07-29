import { icons, Link as LinkIcon, type LucideIcon } from "lucide-react";

interface Props {
  name: string;
  className?: string;
  size?: number;
}

/**
 * Resolves a Lucide icon by name. Maps common platform aliases (Twitter → X-style icon, TikTok → Music2)
 * and falls back to a generic Link icon if the name is unknown.
 */
const aliasMap: Record<string, string> = {
  twitter: "Twitter",
  x: "Twitter",
  tiktok: "Music2",
  pinterest: "Image",
  whatsapp: "MessageCircle",
  telegram: "Send",
  snapchat: "Ghost",
  threads: "AtSign",
  reddit: "MessageSquare",
  discord: "MessageCircle",
};

export const resolveIconName = (input: string): string => {
  if (!input) return "Link";
  // Try exact match first (PascalCase)
  if ((icons as Record<string, LucideIcon>)[input]) return input;
  // Try alias
  const alias = aliasMap[input.toLowerCase()];
  if (alias && (icons as Record<string, LucideIcon>)[alias]) return alias;
  // Try capitalised
  const cap = input.charAt(0).toUpperCase() + input.slice(1).toLowerCase();
  if ((icons as Record<string, LucideIcon>)[cap]) return cap;
  return "Link";
};

const SocialIcon = ({ name, className, size }: Props) => {
  const resolved = resolveIconName(name);
  const Icon = ((icons as Record<string, LucideIcon>)[resolved] || LinkIcon) as LucideIcon;
  return <Icon className={className} size={size} />;
};

export default SocialIcon;
