import { Link } from "wouter";
import { ArrowRight, Award, Clock, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import Layout from "@/components/Layout";

const certifications = [
  "Licensed Massage Therapist (LMT) — California Board",
  "Certified in Swedish & Deep Tissue Massage",
  "Hot Stone Therapy Certification — NCTMB",
  "Prenatal Massage Specialist — AMTA",
  "Aromatherapy Practitioner — NAHA Level 1",
  "CPR & First Aid Certified",
];

const timeline = [
  { year: "2014", title: "Licensed & Certified", desc: "Graduated from the Pacific School of Massage Therapy with honors and obtained California LMT license." },
  { year: "2016", title: "Advanced Specializations", desc: "Completed advanced training in deep tissue and hot stone techniques with leading practitioners in the field." },
  { year: "2018", title: "Opened Serenity", desc: "Founded Serenity Massage Therapy with a vision of creating a truly personalized healing experience." },
  { year: "2021", title: "Prenatal Focus", desc: "Earned specialized certification in prenatal massage, expanding care to expectant mothers throughout pregnancy." },
  { year: "2024", title: "10 Years of Practice", desc: "Celebrating a decade of therapeutic work with over 3,000 individual sessions delivered." },
];

export default function About() {
  return (
    <Layout>
      <div className="pt-24">
        {/* Header */}
        <section className="py-20 px-6 md:px-12 lg:px-20 max-w-7xl mx-auto" data-testid="about-header">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Our Story</span>
              <h1 className="text-5xl md:text-6xl mt-4 mb-6 leading-tight">
                Practiced hands.<br /><em className="font-normal">Genuine care.</em>
              </h1>
              <p className="text-muted-foreground leading-relaxed mb-4 text-lg">
                My name is Elena Vasquez. For over a decade, I have dedicated my practice to the art and science of therapeutic massage — believing deeply that the body has an innate capacity to heal when given the right conditions.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-8">
                I founded Serenity in 2018 because I wanted to build something different: a space where you are truly seen, where your session is never a formula, and where healing is the only agenda.
              </p>
              <Link href="/booking">
                <Button className="text-xs tracking-widest uppercase" data-testid="button-about-book">
                  Book with Elena
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&q=80"
                alt="Therapist portrait"
                className="w-full h-96 object-cover"
                data-testid="img-therapist"
              />
            </div>
          </div>
        </section>

        {/* Mission */}
        <section className="py-20 bg-muted/40" data-testid="mission-section">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <Heart className="w-8 h-8 text-primary mx-auto mb-6" />
            <h2 className="text-3xl md:text-4xl mb-6">Our Mission</h2>
            <p className="text-lg text-muted-foreground leading-relaxed italic font-serif">
              "To provide therapeutic massage of the highest quality in a sanctuary where every client feels heard, respected, and deeply cared for — and to make genuine healing accessible, one session at a time."
            </p>
          </div>
        </section>

        {/* Stats */}
        <section className="py-20 px-6 md:px-12 lg:px-20 max-w-7xl mx-auto" data-testid="stats-section">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "10+", label: "Years in Practice" },
              { value: "3,000+", label: "Sessions Delivered" },
              { value: "6", label: "Certifications" },
              { value: "98%", label: "Return Rate" },
            ].map((stat, i) => (
              <div key={i} data-testid={`stat-${i}`}>
                <div className="text-4xl font-serif font-light text-primary mb-2">{stat.value}</div>
                <div className="text-xs tracking-widest uppercase text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Certifications */}
        <section className="py-20 bg-foreground text-background px-6 md:px-12 lg:px-20" data-testid="certifications-section">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
              <div>
                <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Credentials</span>
                <h2 className="text-4xl text-background mt-4 mb-8">Certifications & Training</h2>
                <ul className="space-y-4">
                  {certifications.map((cert, i) => (
                    <li key={i} className="flex items-start gap-3" data-testid={`cert-${i}`}>
                      <Award className="w-4 h-4 text-primary shrink-0 mt-1" />
                      <span className="text-background/70 text-sm">{cert}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Journey</span>
                <h2 className="text-4xl text-background mt-4 mb-8">Experience Timeline</h2>
                <div className="space-y-8">
                  {timeline.map((item, i) => (
                    <div key={i} className="flex gap-6" data-testid={`timeline-${i}`}>
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
                          <Clock className="w-4 h-4 text-primary" />
                        </div>
                        {i < timeline.length - 1 && <div className="w-px flex-1 bg-background/10 mt-2" />}
                      </div>
                      <div className="pb-8">
                        <div className="text-primary text-xs tracking-widest uppercase mb-1">{item.year}</div>
                        <h4 className="text-background font-sans font-medium mb-2">{item.title}</h4>
                        <p className="text-background/60 text-sm leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-6 text-center" data-testid="about-cta">
          <h2 className="text-4xl mb-6">Ready to experience the difference?</h2>
          <Link href="/booking">
            <Button size="lg" className="text-xs tracking-widest uppercase px-10 h-12" data-testid="button-about-cta">
              Schedule Your Session
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </section>
      </div>
    </Layout>
  );
}
