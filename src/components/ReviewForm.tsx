import { useState } from "react";
import { motion } from "framer-motion";
import { Star, Loader2, CheckCircle2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

const reviewSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email").max(255),
  content: z.string().trim().min(20, "Please share at least 20 characters").max(800),
  rating: z.number().int().min(1).max(5),
});

const ReviewForm = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = reviewSchema.safeParse({ name, email, content, rating });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your entries");
      return;
    }

    setSubmitting(true);

    // Verification check — must have a paid booking under this email
    const { data: bookingRows, error: verifyErr } = await supabase
      .from("bookings")
      .select("id")
      .eq("customer_email", email.trim().toLowerCase())
      .eq("status", "paid")
      .limit(1);

    if (verifyErr) {
      setError("We couldn't verify your booking right now. Please try again.");
      setSubmitting(false);
      return;
    }

    const verified = (bookingRows?.length ?? 0) > 0;


    if (!verified) {
      setError(
        "Only verified travelers can leave reviews. Please use the email you used for booking, or contact us if you've completed a trek."
      );
      setSubmitting(false);
      return;
    }

    const { error: insertErr } = await supabase.from("testimonials").insert({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      content: content.trim(),
      rating,
      is_verified: false, // admin must approve before public display
    });

    setSubmitting(false);

    if (insertErr) {
      setError("Something went wrong submitting your review. Please try again.");
      return;
    }

    setSuccess(true);
    setName(""); setEmail(""); setContent(""); setRating(5);
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl border border-accent/40 p-8 text-center"
        style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(40px)" }}
      >
        <CheckCircle2 className="h-12 w-12 text-accent mx-auto mb-4" />
        <h3 className="font-display text-2xl font-bold text-primary-foreground mb-2">Dhanyabad! 🙏</h3>
        <p className="font-body text-primary-foreground/70 mb-4">
          Your review has been submitted and is pending approval. It'll appear on the site shortly.
        </p>
        <Button variant="ghost" onClick={() => setSuccess(false)} className="text-accent hover:bg-white/5">
          Submit another review
        </Button>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/15 p-6 lg:p-8 space-y-5"
      style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(40px)" }}
    >
      <div>
        <h3 className="font-display text-2xl font-bold text-primary-foreground mb-1">Share your experience</h3>
        <p className="font-body text-sm text-primary-foreground/60">
          Verified travelers only. Use the email you booked with.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="font-body text-xs text-primary-foreground/60 mb-1 block">Your name *</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            className="h-12 rounded-xl bg-white/5 border-white/15 text-primary-foreground placeholder:text-primary-foreground/30"
          />
        </div>
        <div>
          <label className="font-body text-xs text-primary-foreground/60 mb-1 block">Email used for booking *</label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={255}
            className="h-12 rounded-xl bg-white/5 border-white/15 text-primary-foreground placeholder:text-primary-foreground/30"
          />
        </div>
      </div>

      <div>
        <label className="font-body text-xs text-primary-foreground/60 mb-2 block">Rating *</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onMouseEnter={() => setHoverRating(n)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(n)}
              className="p-1 transition-transform hover:scale-110"
              aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
            >
              <Star className={`h-7 w-7 ${(hoverRating || rating) >= n ? "text-accent fill-accent" : "text-white/20"}`} />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="font-body text-xs text-primary-foreground/60 mb-1 block">Your review *</label>
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={800}
          placeholder="Tell us about your trek, your guide, the moments that stuck with you..."
          className="min-h-[120px] rounded-xl bg-white/5 border-white/15 text-primary-foreground placeholder:text-primary-foreground/30"
        />
        <p className="font-body text-[10px] text-primary-foreground/40 mt-1 text-right">{content.length} / 800</p>
      </div>

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
          <ShieldAlert className="h-4 w-4 text-red-400 mt-0.5 shrink-0" />
          <p className="font-body text-xs text-red-300 leading-relaxed">{error}</p>
        </div>
      )}

      <Button
        type="submit"
        disabled={submitting}
        className="w-full h-12 bg-accent text-accent-foreground hover:bg-accent/90 rounded-full font-body gap-2"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {submitting ? "Verifying..." : "Submit review"}
      </Button>
    </form>
  );
};

export default ReviewForm;
