import Container from "./Container.jsx";
import SectionHeading from "./SectionHeading.jsx";
import Reveal from "./Reveal.jsx";
import ServiceFeature from "./ServiceFeature.jsx";
import MediaCard from "./MediaCard.jsx";
import { serviceVideos, galleryImages } from "../data/media.js";

function Gallery() {
  return (
    <section className="bg-beige/60 py-20">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="The spa experience"
            title="See the calm for yourself"
            subtitle="A glimpse of our treatments, our space and the care behind every visit."
          />
        </Reveal>

        {/* Service videos with write-ups, alternating left and right */}
        <div className="mt-16 space-y-20">
          {serviceVideos.map((service, index) => (
            <ServiceFeature
              key={service.id}
              service={service}
              reverse={index % 2 === 1}
            />
          ))}
        </div>

        {/* Still photos with captions */}
        <Reveal className="mt-24">
          <SectionHeading
            eyebrow="Inside the spa"
            title="Details that make the difference"
          />
        </Reveal>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {galleryImages.map((item, index) => (
            <Reveal key={item.id} delay={(index % 4) * 0.1} className="h-full">
              <MediaCard item={item} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default Gallery;
