import { Link } from "wouter";
import { Leaf, Phone, Mail, MapPin, Instagram, Facebook, Clock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-foreground text-background/80 py-16" data-testid="footer">
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Leaf className="w-5 h-5 text-primary" />
              <span className="font-serif text-xl text-background font-medium">Serenity</span>
            </div>
            <p className="text-sm leading-relaxed text-background/60">
              A sanctuary for restoration. Professional massage therapy tailored to your body's unique needs.
            </p>
          </div>

          <div>
            <h4 className="text-background text-sm tracking-widest uppercase mb-5 font-sans font-medium">Explore</h4>
            <ul className="space-y-3">
              {[
                { href: "/", label: "Home" },
                { href: "/about", label: "About" },
                { href: "/services", label: "Services" },
                { href: "/booking", label: "Book Appointment" },
                { href: "/gallery", label: "Gallery" },
                { href: "/testimonials", label: "Testimonials" },
                { href: "/contact", label: "Contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>
                    <span className="text-sm text-background/60 hover:text-background transition-colors cursor-pointer">
                      {link.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-background text-sm tracking-widest uppercase mb-5 font-sans font-medium">Hours</h4>
            <ul className="space-y-3 text-sm text-background/60">
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                <div>
                  <div>Monday – Friday</div>
                  <div className="text-background/80">9:00 AM – 7:00 PM</div>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                <div>
                  <div>Saturday</div>
                  <div className="text-background/80">10:00 AM – 6:00 PM</div>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                <div>
                  <div>Sunday</div>
                  <div className="text-background/80">Closed</div>
                </div>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-background text-sm tracking-widest uppercase mb-5 font-sans font-medium">Contact</h4>
            <ul className="space-y-3 text-sm text-background/60">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0 text-primary" />
                <span>(555) 123-4567</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0 text-primary" />
                <span>hello@serenitymassage.com</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 shrink-0 text-primary mt-0.5" />
                <span>123 Wellness Lane, Suite 4<br />San Francisco, CA 94102</span>
              </li>
            </ul>
            <div className="flex items-center gap-4 mt-6">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-background/50 hover:text-primary transition-colors" data-testid="link-instagram">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-background/50 hover:text-primary transition-colors" data-testid="link-facebook">
                <Facebook className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-background/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-background/40">
          <p>© {new Date().getFullYear()} Serenity Massage Therapy. All rights reserved.</p>
          <Link href="/admin">
            <span className="hover:text-background/60 transition-colors cursor-pointer">Admin</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
