const fs = require("fs");
const p = "C:/Users/kiran karki/Desktop/himalayan-sync/src/data/tripCatalog.ts";
let s = fs.readFileSync(p, "utf8");
const additions = [
  '  t("himalayan-community-school-teaching-and-youth-mentorship-14-days", "Himalayan Community School Teaching & Youth Mentorship – 14 Days", "trek", 14, "Easy", 890, "Gorkha / Solukhumbu", "Partner with rural Himalayan community schools to support English literacy, STEM workshops, and youth sports.", ["Rural school classroom support", "Homestay with local teacher families", "100% community trust reinvestment"], "2,100 m"),',
  '  t("rural-health-and-sanitation-trust-support-program-10-days", "Rural Health & Sanitation Trust Support Program – 10 Days", "trek", 10, "Easy", 790, "Kavre / Dhading", "Collaborate with local Himalayan health trusts on hygiene education, clean-water station maintenance, and clinic outreach.", ["Community health trust partnership", "Clean water & sanitation workshops", "Cultural immersion in hill villages"], "1,900 m"),',
  '  t("women-s-empowerment-and-micro-enterprise-trust-initiative-12-days", "Women\'s Empowerment & Micro-Enterprise Trust Initiative – 12 Days", "trek", 12, "Easy", 850, "Pokhara / Bandipur", "Support women-led weaving cooperatives, homestay hospitality training, and local trust micro-enterprise programs.", ["Women\'s cooperative mentorship", "Eco-tourism & financial literacy support", "Authentic hill-town homestay"], "1,400 m"),',
  '  t("monastery-english-and-eco-education-volunteer-program-14-days", "Monastery English & Eco-Education Volunteer Program – 14 Days", "trek", 14, "Easy", 920, "Kathmandu / Pharping", "Teach conversational English and environmental stewardship to young monks and nuns alongside monastery cultural life.", ["Monastic school English exchange", "Leave-No-Trace eco-education", "Guided meditation & heritage walks"], "1,800 m"),',
  '  t("sustainable-village-water-and-trail-conservation-project-10-days", "Sustainable Village Water & Trail Conservation Project – 10 Days", "trek", 10, "Moderate", 820, "Langtang / Helambu", "Work alongside local village conservation trusts to restore stone trails, plant native trees, and build refill stations.", ["Trail restoration & tree planting", "Plastic-free refill station build", "Local community trust partnership"], "2,600 m"),'
];
const marker = "];\n\nexport const tripBySlug";
const markerCr = "];\r\n\r\nexport const tripBySlug";
if (s.includes(markerCr)) {
  s = s.replace(markerCr, "\r\n  // Voluntourism Programs\r\n" + additions.join("\r\n") + "\r\n" + markerCr);
} else if (s.includes(marker)) {
  s = s.replace(marker, "\n  // Voluntourism Programs\n" + additions.join("\n") + "\n" + marker);
} else {
  console.error("Marker not found");
  process.exit(1);
}
fs.writeFileSync(p, s, "utf8");
console.log("Added voluntourism programs to tripCatalog.ts");
