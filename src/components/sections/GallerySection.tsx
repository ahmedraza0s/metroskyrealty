import { CinematicGallery } from "@/components/gallery/CinematicGallery";
import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { galleryItems } from "@/content/gallery";

/** Not a `Section`: its `overflow-hidden` would stop the stage from sticking. */
export function GallerySection() {
  return (
    <section id="gallery" data-tone="dark" aria-labelledby="gallery-title" className="cinema scroll-mt-18">
      <Container className="py-20 md:py-28">
        <Reveal>
          <SectionHeading sectionId="gallery" index="02" eyebrow="Gallery" title="The project in pictures" />
        </Reveal>
      </Container>
      <CinematicGallery items={galleryItems} />
    </section>
  );
}
