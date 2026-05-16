import { useState } from "react";
import { Phone, Mail, MapPin, Clock, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import { useCreateContactMessage } from "@workspace/api-client-react";

export default function Contact() {
  const createMessage = useCreateContactMessage();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Valid email is required";
    if (!form.subject.trim()) e.subject = "Subject is required";
    if (!form.message.trim()) e.message = "Message is required";
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    createMessage.mutate(
      { data: form },
      {
        onSuccess: () => setSubmitted(true),
        onError: () => toast({ title: "Failed to send", description: "Please try again or call us.", variant: "destructive" }),
      }
    );
  };

  return (
    <Layout>
      <div className="pt-24">
        <section className="py-20 px-6 md:px-12 lg:px-20 max-w-7xl mx-auto" data-testid="contact-section">
          <div className="text-center mb-16">
            <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Reach Out</span>
            <h1 className="text-5xl md:text-6xl mt-4 mb-4">Get in Touch</h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              We'd love to hear from you. Send us a message and we'll respond within one business day.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-16">
            {/* Contact Info */}
            <div className="lg:col-span-2 space-y-8" data-testid="contact-info">
              <div>
                <h3 className="text-xs tracking-widest uppercase text-muted-foreground mb-6">Contact Details</h3>
                <div className="space-y-5">
                  <div className="flex items-center gap-4" data-testid="contact-phone">
                    <div className="w-10 h-10 bg-primary/10 flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-0.5">Phone</div>
                      <a href="tel:5551234567" className="hover:text-primary transition-colors">(555) 123-4567</a>
                    </div>
                  </div>
                  <div className="flex items-center gap-4" data-testid="contact-email">
                    <div className="w-10 h-10 bg-primary/10 flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-0.5">Email</div>
                      <a href="mailto:hello@serenitymassage.com" className="hover:text-primary transition-colors">hello@serenitymassage.com</a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4" data-testid="contact-address">
                    <div className="w-10 h-10 bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-0.5">Address</div>
                      <div>123 Wellness Lane, Suite 4<br />San Francisco, CA 94102</div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs tracking-widest uppercase text-muted-foreground mb-6">Business Hours</h3>
                <div className="space-y-3 text-sm">
                  {[
                    { day: "Monday – Friday", hours: "9:00 AM – 7:00 PM" },
                    { day: "Saturday", hours: "10:00 AM – 6:00 PM" },
                    { day: "Sunday", hours: "Closed" },
                  ].map((h, i) => (
                    <div key={i} className="flex items-center gap-3" data-testid={`hours-${i}`}>
                      <Clock className="w-4 h-4 text-primary shrink-0" />
                      <div className="flex items-center justify-between flex-1">
                        <span className="text-muted-foreground">{h.day}</span>
                        <span className={h.hours === "Closed" ? "text-muted-foreground/60" : "font-medium"}>{h.hours}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-3" data-testid="contact-form-wrapper">
              {submitted ? (
                <div className="flex flex-col items-center justify-center h-full py-16 text-center" data-testid="contact-success">
                  <CheckCircle className="w-14 h-14 text-primary mb-6" />
                  <h3 className="text-3xl mb-3">Message Sent</h3>
                  <p className="text-muted-foreground">Thank you, {form.name}. We'll be in touch within one business day.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6 border border-border p-8" data-testid="contact-form">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="name" className="text-xs tracking-widest uppercase text-muted-foreground">Full Name *</Label>
                      <Input id="name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-2" data-testid="input-contact-name" />
                      {errors.name && <p className="text-destructive text-xs mt-1">{errors.name}</p>}
                    </div>
                    <div>
                      <Label htmlFor="cemail" className="text-xs tracking-widest uppercase text-muted-foreground">Email Address *</Label>
                      <Input id="cemail" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="mt-2" data-testid="input-contact-email" />
                      {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="csubject" className="text-xs tracking-widest uppercase text-muted-foreground">Subject *</Label>
                    <Input id="csubject" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} className="mt-2" data-testid="input-contact-subject" />
                    {errors.subject && <p className="text-destructive text-xs mt-1">{errors.subject}</p>}
                  </div>
                  <div>
                    <Label htmlFor="cmessage" className="text-xs tracking-widest uppercase text-muted-foreground">Message *</Label>
                    <Textarea id="cmessage" value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} rows={5} className="mt-2" data-testid="textarea-contact-message" />
                    {errors.message && <p className="text-destructive text-xs mt-1">{errors.message}</p>}
                  </div>
                  <Button type="submit" className="w-full text-xs tracking-widest uppercase h-11" disabled={createMessage.isPending} data-testid="button-submit-contact">
                    {createMessage.isPending ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              )}
            </div>
          </div>

          {/* Map */}
          <div className="mt-16" data-testid="map-section">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.0!2d-122.4194!3d37.7749!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzfCsDQ2JzI5LjciTiAxMjLCsDI1JzA5LjgiVw!5e0!3m2!1sen!2sus!4v1620000000000!5m2!1sen!2sus"
              width="100%"
              height="400"
              style={{ border: 0, filter: "grayscale(30%)" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Serenity Massage Therapy Location"
              data-testid="map-iframe"
            />
          </div>
        </section>
      </div>
    </Layout>
  );
}
