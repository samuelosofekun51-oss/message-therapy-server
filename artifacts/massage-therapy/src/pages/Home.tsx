import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Star, ChevronLeft, ChevronRight, CheckCircle, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";
import { useListServices, useListTestimonials } from "@workspace/api-client-react";

function useInView(ref: React.RefObject<Element | null>) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold: 0.15 });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref]);
  return inView;
}

const benefits = [
  { title: "Stress Relief", desc: "Measurably lowers cortisol levels and activates the parasympathetic nervous system." },
  { title: "Pain Management", desc: "Targeted therapy for chronic muscle tension, repetitive strain, and injury recovery." },
  { title: "Better Sleep", desc: "Promotes deeper, more restorative sleep by calming the central nervous system." },
  { title: "Improved Circulation", desc: "Enhanced blood flow delivers oxygen and nutrients to fatigued tissues." },
  { title: "Mental Clarity", desc: "Releases mental fog and restores focus through physical and neurological calm." },
  { title: "Immune Support", desc: "Stimulates lymphatic flow, aiding the body's natural detoxification processes." },
];

export default function Home() {
  const { data: services } = useListServices();
  const { data: testimonials } = useListTestimonials();
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const heroRef = useRef<HTMLDivElement>(null);
  const benefitsRef = useRef<HTMLDivElement>(null);
  const servicesRef = useRef<HTMLDivElement>(null);
  const benefitsInView = useInView(benefitsRef);
  const servicesInView = useInView(servicesRef);

  useEffect(() => {
    if (!testimonials || testimonials.length === 0) return;
    const t = setInterval(() => setTestimonialIdx(i => (i + 1) % testimonials.length), 5000);
    return () => clearInterval(t);
  }, [testimonials]);
  const featuredServices = Array.isArray(services) ? services.filter((s: any) => s.isActive).slice(0, 3) : [];
  const approvedTestimonials = Array.isArray(testimonials) ? testimonials : [];
  const currentTestimonial = approvedTestimonials[testimonialIdx];

  return (
    <Layout>
      {/* Hero */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        data-testid="hero-section"
      >
        <div
          className="absolute inset-0 bg-gradient-to-br from-stone-900 via-stone-800 to-stone-700"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1800&q=80')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-stone-900/60" />
        </div>
        <div className="relative z-10 text-center max-w-3xl mx-auto px-6">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Leaf className="w-4 h-4 text-primary" />
            <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Serenity Massage Therapy</span>
          </div>
          <h1 className="text-5xl md:text-7xl text-white mb-6 leading-tight" data-testid="hero-heading">
            Restore. <br /><em className="font-normal">Renew.</em> <br />Revive.
          </h1>
          <p className="text-white/70 text-lg md:text-xl mb-10 max-w-xl mx-auto leading-relaxed font-sans font-light" data-testid="hero-subtext">
            Professional massage therapy in a sanctuary designed for deep restoration. Your body deserves this.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/booking">
              <Button size="lg" className="text-xs tracking-widest uppercase px-8 h-12" data-testid="button-hero-book">
                Book Your Session
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/services">
              <Button size="lg" variant="outline" className="text-xs tracking-widest uppercase px-8 h-12 border-white/30 text-white bg-white/10 hover:bg-white/20" data-testid="button-hero-services">
                View Services
              </Button>
            </Link>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-px h-12 bg-white/30 mx-auto" />
        </div>
      </section>

      {/* Intro */}
      <section className="py-24 px-6 md:px-12 lg:px-20 max-w-7xl mx-auto" data-testid="intro-section">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Our Philosophy</span>
            <h2 className="text-4xl md:text-5xl mt-4 mb-6 leading-tight">
              Healing is not a luxury.<br />It is essential.
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              At Serenity, we believe that intentional touch has profound power. Our practice is built on the understanding that the body holds its history — and that skilled, compassionate therapy can release what stress and time have accumulated.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-8">
              Every session is customized. Every client is heard. We work with your body, not against it.
            </p>
            <Link href="/about">
              <Button variant="outline" className="text-xs tracking-widest uppercase" data-testid="button-learn-more">
                Learn More About Us
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=80"
              alt="Serene massage room"
              className="w-full h-80 object-cover"
              data-testid="img-intro"
            />
            <div className="absolute -bottom-6 -left-6 bg-primary text-primary-foreground p-6 hidden md:block">
              <div className="text-3xl font-serif font-light">10+</div>
              <div className="text-xs tracking-widest uppercase mt-1 opacity-80">Years of Care</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services */}
      <section
        ref={servicesRef}
        className="py-24 px-6 md:px-12 lg:px-20 bg-muted/40"
        data-testid="featured-services-section"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Our Offerings</span>
            <h2 className="text-4xl md:text-5xl mt-4">Signature Treatments</h2>
          </div>
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-8 transition-all duration-700 ${servicesInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            {featuredServices.map((service, i) => (
              <div
                key={service.id}
                className="bg-card border border-card-border p-8 group hover:border-primary/30 transition-all duration-300"
                style={{ transitionDelay: `${i * 100}ms` }}
                data-testid={`card-service-${service.id}`}
              >
                <div className="text-primary/40 text-6xl font-serif mb-4 font-light">0{i + 1}</div>
                <h3 className="text-xl mb-3">{service.name}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-6 line-clamp-3">{service.description}</p>
                <div className="flex items-center justify-between text-sm mb-6">
                  <span className="text-muted-foreground">{service.duration} min</span>
                  <span className="font-medium">${Number(service.price).toFixed(0)}</span>
                </div>
                <Link href="/booking">
                  <Button variant="outline" size="sm" className="w-full text-xs tracking-widest uppercase group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-all" data-testid={`button-book-service-${service.id}`}>
                    Book This
                  </Button>
                </Link>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link href="/services">
              <Button variant="ghost" className="text-xs tracking-widest uppercase" data-testid="button-view-all-services">
                View All Services
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section
        ref={benefitsRef}
        className="py-24 px-6 md:px-12 lg:px-20 max-w-7xl mx-auto"
        data-testid="benefits-section"
      >
        <div className="text-center mb-16">
          <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Why Massage</span>
          <h2 className="text-4xl md:text-5xl mt-4">The Science of Touch</h2>
        </div>
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 transition-all duration-700 ${benefitsInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          {benefits.map((b, i) => (
            <div
              key={b.title}
              className="flex gap-4"
              style={{ transitionDelay: `${i * 80}ms` }}
              data-testid={`benefit-${i}`}
            >
              <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-sans font-medium mb-2">{b.title}</h4>
                <p className="text-muted-foreground text-sm leading-relaxed">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      {approvedTestimonials.length > 0 && (
        <section className="py-24 bg-foreground text-background" data-testid="testimonials-section">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Client Stories</span>
            <h2 className="text-4xl md:text-5xl mt-4 mb-16 text-background">What Our Clients Say</h2>
            {currentTestimonial && (
              <div className="relative" data-testid={`testimonial-${testimonialIdx}`}>
                <div className="flex justify-center mb-6">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < currentTestimonial.rating ? "fill-primary text-primary" : "text-background/20"}`}
                    />
                  ))}
                </div>
                <blockquote className="text-xl md:text-2xl text-background/80 italic font-serif leading-relaxed mb-8">
                  "{currentTestimonial.comment}"
                </blockquote>
                <p className="text-background/50 text-sm tracking-widest uppercase">{currentTestimonial.customerName}</p>
              </div>
            )}
            <div className="flex items-center justify-center gap-6 mt-10">
              <button
                onClick={() => setTestimonialIdx(i => (i - 1 + approvedTestimonials.length) % approvedTestimonials.length)}
                className="text-background/40 hover:text-background transition-colors"
                data-testid="button-testimonial-prev"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className="flex gap-2">
                {approvedTestimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setTestimonialIdx(i)}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${i === testimonialIdx ? "bg-primary w-4" : "bg-background/30"}`}
                    data-testid={`button-testimonial-dot-${i}`}
                  />
                ))}
              </div>
              <button
                onClick={() => setTestimonialIdx(i => (i + 1) % approvedTestimonials.length)}
                className="text-background/40 hover:text-background transition-colors"
                data-testid="button-testimonial-next"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Booking CTA */}
      <section className="py-24 px-6 text-center" data-testid="cta-section">
        <div className="max-w-2xl mx-auto">
          <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Ready to Begin?</span>
          <h2 className="text-4xl md:text-5xl mt-4 mb-6">Your First Step Toward Restoration</h2>
          <p className="text-muted-foreground mb-10 leading-relaxed">
            Schedule your appointment today and experience the difference of truly personalized care.
          </p>
          <Link href="/booking">
            <Button size="lg" className="text-xs tracking-widest uppercase px-10 h-12" data-testid="button-cta-book">
              Book an Appointment
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
