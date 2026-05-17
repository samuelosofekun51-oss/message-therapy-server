import { useState } from "react";
import { Star, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import Layout from "@/components/Layout";
import { useListTestimonials, useCreateTestimonial, getListTestimonialsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

function StarRating({ rating, onChange }: { rating: number; onChange?: (r: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1" data-testid="star-rating">
      {Array.from({ length: 5 }).map((_, i) => (
        <button
          type="button"
          key={i}
          onClick={() => onChange?.(i + 1)}
          onMouseEnter={() => onChange && setHover(i + 1)}
          onMouseLeave={() => onChange && setHover(0)}
          className={onChange ? "cursor-pointer" : "cursor-default"}
          data-testid={`star-${i + 1}`}
        >
          <Star
            className={`w-5 h-5 transition-colors ${
              i < (hover || rating) ? "fill-primary text-primary" : "text-muted-foreground/30"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function Testimonials() {
  const { data: testimonials, isLoading } = useListTestimonials();
  const createTestimonial = useCreateTestimonial();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({ customerName: "", rating: 5, comment: "" });
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.customerName.trim()) e.customerName = "Name is required";
    if (form.rating < 1) e.rating = "Please select a rating";
    if (!form.comment.trim()) e.comment = "Review is required";
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    createTestimonial.mutate(
      { data: form },
      {
        onSuccess: () => {
          setSubmitted(true);
          queryClient.invalidateQueries({ queryKey: getListTestimonialsQueryKey() });
        },
        onError: () => toast({ title: "Failed to submit", description: "Please try again.", variant: "destructive" }),
      }
    );
  };

  return (
    <Layout>
      <div className="pt-24">
        <section className="py-20 px-6 md:px-12 lg:px-20 max-w-7xl mx-auto" data-testid="testimonials-page">
          <div className="text-center mb-16">
            <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Real Experiences</span>
            <h1 className="text-5xl md:text-6xl mt-4 mb-4">Client Reviews</h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              These are the words of people who've experienced Serenity firsthand. We're proud of every one.
            </p>
          </div>

          {/* Testimonials Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="border border-border p-8 space-y-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20" data-testid="testimonials-grid">
              {(Array.isArray(testimonials) ? testimonials : []).map(t => (
                <div key={t.id} className="border border-border p-8 hover:border-primary/30 transition-colors" data-testid={`testimonial-card-${t.id}`}>
                  <StarRating rating={t.rating} />
                  <blockquote className="mt-4 text-muted-foreground leading-relaxed italic font-serif text-sm">
                    "{t.comment}"
                  </blockquote>
                  <div className="mt-6 pt-4 border-t border-border">
                    <p className="text-xs tracking-widest uppercase">{t.customerName}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(t.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Submit Form */}
          <div className="max-w-2xl mx-auto border border-border p-10" data-testid="testimonial-form-section">
            {submitted ? (
              <div className="text-center py-8" data-testid="testimonial-submitted">
                <Send className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-2xl mb-2">Thank You!</h3>
                <p className="text-muted-foreground text-sm">Your review has been submitted and is pending approval. We appreciate you sharing your experience.</p>
              </div>
            ) : (
              <>
                <h3 className="text-2xl text-center mb-8">Share Your Experience</h3>
                <form onSubmit={handleSubmit} className="space-y-6" data-testid="testimonial-form">
                  <div>
                    <Label className="text-xs tracking-widest uppercase text-muted-foreground">Your Name *</Label>
                    <Input
                      value={form.customerName}
                      onChange={e => setForm(f => ({ ...f, customerName: e.target.value }))}
                      className="mt-2"
                      placeholder="First name or initials"
                      data-testid="input-testimonial-name"
                    />
                    {errors.customerName && <p className="text-destructive text-xs mt-1">{errors.customerName}</p>}
                  </div>
                  <div>
                    <Label className="text-xs tracking-widest uppercase text-muted-foreground">Your Rating *</Label>
                    <div className="mt-3">
                      <StarRating rating={form.rating} onChange={r => setForm(f => ({ ...f, rating: r }))} />
                    </div>
                    {errors.rating && <p className="text-destructive text-xs mt-1">{errors.rating}</p>}
                  </div>
                  <div>
                    <Label className="text-xs tracking-widest uppercase text-muted-foreground">Your Review *</Label>
                    <Textarea
                      value={form.comment}
                      onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
                      rows={4}
                      className="mt-2"
                      placeholder="Describe your experience at Serenity..."
                      data-testid="textarea-testimonial-comment"
                    />
                    {errors.comment && <p className="text-destructive text-xs mt-1">{errors.comment}</p>}
                  </div>
                  <Button type="submit" className="w-full text-xs tracking-widest uppercase h-11" disabled={createTestimonial.isPending} data-testid="button-submit-testimonial">
                    {createTestimonial.isPending ? "Submitting..." : "Submit Review"}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">Reviews are moderated and typically approved within 24 hours.</p>
                </form>
              </>
            )}
          </div>
        </section>
      </div>
    </Layout>
  );
}
