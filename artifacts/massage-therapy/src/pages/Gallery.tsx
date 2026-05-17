import { useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Layout from "@/components/Layout";
import { useListGalleryImages } from "@workspace/api-client-react";

const defaultImages = [
  { id: 0, imageUrl: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80", altText: "Massage therapy session" },
  { id: 1, imageUrl: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=80", altText: "Serene treatment room" },
  { id: 2, imageUrl: "https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=800&q=80", altText: "Hot stone therapy" },
  { id: 3, imageUrl: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=80", altText: "Relaxation space" },
  { id: 4, imageUrl: "https://images.unsplash.com/photo-1607619662634-3ac55ec0e216?w=800&q=80", altText: "Essential oils" },
  { id: 5, imageUrl: "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&q=80", altText: "Spa ambiance" },
  { id: 6, imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80", altText: "Treatment preparation" },
  { id: 7, imageUrl: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&q=80", altText: "Wellness sanctuary" },
];

export default function Gallery() {
  const { data: galleryImages, isLoading } = useListGalleryImages();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const images = (galleryImages && galleryImages.length > 0) ? galleryImages : defaultImages;

  const openLightbox = (idx: number) => {
    setLightboxIdx(idx);
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    setLightboxIdx(null);
    document.body.style.overflow = "";
  };

  const prevImage = () => {
    if (lightboxIdx === null) return;
    setLightboxIdx((lightboxIdx - 1 + images.length) % images.length);
  };

  const nextImage = () => {
    if (lightboxIdx === null) return;
    setLightboxIdx((lightboxIdx + 1) % images.length);
  };

  return (
    <Layout>
      <div className="pt-24">
        <section className="py-20 px-6 md:px-12 lg:px-20 max-w-7xl mx-auto" data-testid="gallery-section">
          <div className="text-center mb-16">
            <span className="text-primary text-xs tracking-[0.3em] uppercase font-sans">Our Space</span>
            <h1 className="text-5xl md:text-6xl mt-4 mb-6">The Serenity Experience</h1>
            <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Step inside our sanctuary. Every detail has been considered — the lighting, the textures, the scent. From the moment you arrive, restoration begins.
            </p>
          </div>

          {isLoading ? (
            <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
              {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="w-full h-64 break-inside-avoid" />)}
            </div>
          ) : (
            <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4" data-testid="gallery-grid">
              {(Array.isArray(images) ? images : []).map((img, i) => (
                <div
                  key={img.id}
                  className="break-inside-avoid cursor-pointer group relative overflow-hidden"
                  onClick={() => openLightbox(i)}
                  data-testid={`gallery-img-${img.id}`}
                >
                  <img
                    src={img.imageUrl}
                    alt={img.altText}
                    className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-all duration-300 flex items-center justify-center">
                    <span className="text-background text-xs tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300">View</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Lightbox */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 bg-foreground/95 z-[100] flex items-center justify-center"
          onClick={closeLightbox}
          data-testid="lightbox"
        >
          <button
            className="absolute top-4 right-4 text-background/60 hover:text-background transition-colors"
            onClick={closeLightbox}
            data-testid="button-lightbox-close"
          >
            <X className="w-8 h-8" />
          </button>
          <button
            className="absolute left-4 text-background/60 hover:text-background transition-colors"
            onClick={(e) => { e.stopPropagation(); prevImage(); }}
            data-testid="button-lightbox-prev"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
          <img
            src={images[lightboxIdx].imageUrl}
            alt={images[lightboxIdx].altText}
            className="max-w-4xl max-h-[80vh] object-contain"
            onClick={(e) => e.stopPropagation()}
            data-testid="lightbox-image"
          />
          <button
            className="absolute right-4 text-background/60 hover:text-background transition-colors"
            onClick={(e) => { e.stopPropagation(); nextImage(); }}
            data-testid="button-lightbox-next"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
          <div className="absolute bottom-4 text-background/40 text-sm">
            {lightboxIdx + 1} / {images.length}
          </div>
        </div>
      )}
    </Layout>
  );
}
