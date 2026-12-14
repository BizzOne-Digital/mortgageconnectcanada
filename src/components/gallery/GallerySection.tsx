import dynamic from "next/dynamic";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { PublicImage } from "@/lib/data";

const Gallery = dynamic(() => import("./Gallery"));

export function GallerySection({ images, title = "Gallery", intro }: { images: PublicImage[]; title?: string; intro?: string }) {
  if (!images.length) return null;
  return (
    <section aria-labelledby="gallery-title" className="bg-white py-20 sm:py-24">
      <div className="container-x">
        <SectionHeading id="gallery-title" eyebrow="Gallery" title={title} intro={intro ?? "Illustrative images of homes and the moments that matter on the path to ownership."} />
        <div className="mt-12"><Gallery images={images} /></div>
      </div>
    </section>
  );
}
