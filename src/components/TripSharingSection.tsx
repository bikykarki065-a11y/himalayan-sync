import { useState } from "react";
import { Users, Calendar, MapPin, ArrowRight, Plus, Sparkles, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface DepartureGroup {
  id: string;
  trekName: string;
  destination: string;
  dates: string;
  groupSize: string;
  spotsLeft: number;
  hostName: string;
  hostCountry: string;
  pricePerPerson: string;
  status: "Guaranteed" | "2 Spots Open" | "Almost Full";
}

const initialDepartures: DepartureGroup[] = [
  {
    id: "group-1",
    trekName: "Everest Base Camp with Helicopter Return",
    destination: "Everest Region, Nepal",
    dates: "14 Oct – 26 Oct 2026",
    groupSize: "6 / 8 Trekkers",
    spotsLeft: 2,
    hostName: "Marc & Sarah",
    hostCountry: "🇨🇦 Canada",
    pricePerPerson: "$1,850",
    status: "2 Spots Open",
  },
  {
    id: "group-2",
    trekName: "Annapurna Circuit & Tilicho Lake",
    destination: "Annapurna Region, Nepal",
    dates: "02 Nov – 18 Nov 2026",
    groupSize: "4 / 6 Trekkers",
    spotsLeft: 2,
    hostName: "Liam Jenkins",
    hostCountry: "🇬🇧 UK",
    pricePerPerson: "$1,420",
    status: "Guaranteed",
  },
  {
    id: "group-3",
    trekName: "Upper Mustang Jeep & Trekking Adventure",
    destination: "Mustang, Nepal",
    dates: "10 May – 25 May 2027",
    groupSize: "5 / 8 Trekkers",
    spotsLeft: 3,
    hostName: "Sophie M.",
    hostCountry: "🇦🇺 Australia",
    pricePerPerson: "$2,100",
    status: "Guaranteed",
  },
];

const TripSharingSection = () => {
  const [openModal, setOpenModal] = useState(false);
  const [departures, setDepartures] = useState<DepartureGroup[]>(initialDepartures);
  const [form, setForm] = useState({
    name: "",
    email: "",
    trekName: "Everest Base Camp Trek",
    preferredDates: "",
    groupNotes: "",
  });

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.preferredDates) {
      toast.error("Please fill in your name, email and preferred dates.");
      return;
    }

    const newGroup: DepartureGroup = {
      id: `custom-${Date.now()}`,
      trekName: form.trekName,
      destination: "Nepal / Custom Route",
      dates: form.preferredDates,
      groupSize: "1 / 6 Trekkers",
      spotsLeft: 5,
      hostName: form.name,
      hostCountry: "🌍 International Trekker",
      pricePerPerson: "Group Tier Discounted",
      status: "2 Spots Open",
    };

    setDepartures([newGroup, ...departures]);
    toast.success("Group departure request posted! We'll match co-trekkers with you shortly.");
    setOpenModal(false);
    setForm({ name: "", email: "", trekName: "Everest Base Camp Trek", preferredDates: "", groupNotes: "" });
  };

  return (
    <section id="trip-sharing" className="py-24 lg:py-32 bg-secondary/30 scroll-mt-24">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/15 text-accent text-xs font-semibold uppercase tracking-wider mb-4">
            <Users className="h-4 w-4" /> Co-Trekking & Group Departure Finder
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Share Your <span className="text-primary">Journey</span>, Split the Costs
          </h2>
          <p className="font-body text-muted-foreground text-lg leading-relaxed">
            Join an existing open small-group departure or post your own dates to pair with fellow solo travelers, couples, and friends.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {departures.map((group) => (
            <div
              key={group.id}
              className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-elevated transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <Badge
                    className={`text-[10px] ${
                      group.status === "Guaranteed"
                        ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-600 border-amber-500/30"
                    }`}
                  >
                    {group.status}
                  </Badge>
                  <span className="text-xs font-bold text-accent">{group.pricePerPerson} / person</span>
                </div>

                <h3 className="font-display text-xl font-bold text-foreground mb-2 leading-snug">
                  {group.trekName}
                </h3>
                <p className="font-body text-xs text-muted-foreground flex items-center gap-1 mb-4">
                  <MapPin className="h-3.5 w-3.5 text-primary" /> {group.destination}
                </p>

                <div className="bg-muted/50 rounded-xl p-3 space-y-2 text-xs font-body mb-4">
                  <div className="flex items-center justify-between text-foreground">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-accent" /> Dates:
                    </span>
                    <span className="font-semibold">{group.dates}</span>
                  </div>
                  <div className="flex items-center justify-between text-foreground">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-primary" /> Group:
                    </span>
                    <span className="font-semibold">{group.groupSize}</span>
                  </div>
                  <div className="flex items-center justify-between text-foreground">
                    <span className="text-muted-foreground">Hosted by:</span>
                    <span className="font-semibold">{group.hostName} ({group.hostCountry})</span>
                  </div>
                </div>
              </div>

              <a
                href={`https://wa.me/9779808775138?text=${encodeURIComponent(
                  `Namaste! I want to join the open group departure for ${group.trekName} (${group.dates}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2 rounded-xl text-sm">
                  <MessageCircle className="h-4 w-4" /> Join This Departure Group
                </Button>
              </a>
            </div>
          ))}
        </div>

        {/* CTA to post own group */}
        <div className="bg-card border border-primary/20 rounded-3xl p-8 text-center max-w-3xl mx-auto shadow-md">
          <Sparkles className="h-8 w-8 text-accent mx-auto mb-3" />
          <h3 className="font-display text-2xl font-bold text-foreground mb-2">
            Have Specific Trekking Dates in Mind?
          </h3>
          <p className="font-body text-sm text-muted-foreground mb-6 max-w-xl mx-auto">
            Post your preferred departure dates. We will list your trip on our co-trekking bulletin and match compatible trekkers to save on guide & transport costs.
          </p>
          <Button
            onClick={() => setOpenModal(true)}
            className="bg-accent text-accent-foreground hover:bg-accent/90 px-8 py-6 rounded-full font-body font-semibold text-base gap-2 shadow-elevated"
          >
            <Plus className="h-5 w-5" /> Post Open Departure Dates
          </Button>
        </div>
      </div>

      {/* Modal to post open departure */}
      <Dialog open={openModal} onOpenChange={setOpenModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Post Your Open Departure</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateGroup} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label>Your Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Alex Morgan"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Email Address</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="alex@example.com"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Trek / Route Name</Label>
              <Input
                value={form.trekName}
                onChange={(e) => setForm({ ...form, trekName: e.target.value })}
                placeholder="e.g. Manaslu Circuit Trek"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Preferred Dates or Month</Label>
              <Input
                value={form.preferredDates}
                onChange={(e) => setForm({ ...form, preferredDates: e.target.value })}
                placeholder="e.g. 15 Oct – 30 Oct 2026"
                required
              />
            </div>
            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90 py-6 mt-2 font-semibold">
              Post Departure & Find Trekkers
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default TripSharingSection;
