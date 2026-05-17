import { Link } from "wouter";
import { Clock, DollarSign, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Layout from "@/components/Layout";
import { useListServices } from "@workspace/api-client-react";

const serviceImages: Record<string, string> = {
  "Swedish Massage": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80",
  "Deep Tissue Massage": "https://images.unsplash.com/photo-1598901865264-4f9b4b2fb0e1?w=800&q=80",
  "Hot Stone Massage": "https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=800&q=80",
  "Prenatal Massage": "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=80",
  "Aromatherapy Massage": "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&q=80",
};

export default function Services() {
  const { data: services, isLoading } = useListServices();

  return (
    <Layout>
      <div className="pt-24">
        {/* Header */}
        <section className="py-20 px-6 md:px-12 lg:px-20 max-w-7xl mx-auto text-center" data-testid="services-header">
          <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">What We Offer</span>
          <h1 className="text-5xl md:text-6xl mt-4 mb-6">Our Treatments</h1>
          <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Each treatment is tailored to your body's specific needs. Tell us what you're working with — we'll find the right approach.
          </p>
        </section>

        {/* Services Grid */}
        <section className="pb-24 px-6 md:px-12 lg:px-20 max-w-7xl mx-auto" data-testid="services-grid">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-16">
              {[1, 2, 3].map(i => (
                <div key={i} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <Skeleton className="h-80" />
                  <div className="space-y-4 py-4">
                    <Skeleton className="h-6 w-40" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-10 w-32" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-24">
              {(Array.isArray(services) ? services : []).filter(s => s.isActive).map((service, i) => (
                <div
                  key={service.id}
                  className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${i % 2 === 1 ? "lg:grid-flow-col-dense" : ""}`}
                  data-testid={`service-card-${service.id}`}
                >
                  <div className={i % 2 === 1 ? "lg:col-start-2" : ""}>
                    <img
                      src={service.imageUrl || serviceImages[service.name] || "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80"}
                      alt={service.name}
                      className="w-full h-80 object-cover"
                      data-testid={`img-service-${service.id}`}
                    />
                  </div>
                  <div className={i % 2 === 1 ? "lg:col-start-1 lg:row-start-1" : ""}>
                    <div className="text-primary/30 text-7xl font-serif font-light mb-4">0{i + 1}</div>
                    <h2 className="text-3xl mb-4">{service.name}</h2>
                    <p className="text-muted-foreground leading-relaxed mb-6">{service.description}</p>
                    <div className="flex items-center gap-8 mb-8">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-primary" />
                        <span>{service.duration} minutes</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="w-4 h-4 text-primary" />
                        <span>${Number(service.price).toFixed(0)}</span>
                      </div>
                    </div>
                    <Link href={`/booking`}>
                      <Button className="text-xs tracking-widest uppercase" data-testid={`button-book-${service.id}`}>
                        Book This Treatment
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Pricing summary */}
        <section className="py-16 bg-muted/40 px-6 md:px-12 lg:px-20" data-testid="pricing-section">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl text-center mb-10">Quick Reference</h2>
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="pricing-table">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 text-xs tracking-widest uppercase text-muted-foreground font-normal">Treatment</th>
                    <th className="text-center py-3 text-xs tracking-widest uppercase text-muted-foreground font-normal">Duration</th>
                    <th className="text-right py-3 text-xs tracking-widest uppercase text-muted-foreground font-normal">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {(Array.isArray(services) ? services : []).filter(s => s.isActive).map(s => (
                    <tr key={s.id} className="border-b border-border/50 hover:bg-background/50 transition-colors">
                      <td className="py-4 font-serif">{s.name}</td>
                      <td className="py-4 text-center text-muted-foreground text-sm">{s.duration} min</td>
                      <td className="py-4 text-right font-medium">${Number(s.price).toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
