import Container from "./Container.jsx";
import SectionHeading from "./SectionHeading.jsx";
import Reveal from "./Reveal.jsx";
import MediaCard from "./MediaCard.jsx";
import { media } from "../data/media.js";

function Gallery() {
  return (
    <section className="bg-beige/60 py-20">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="The spa experience"
            title="See the calm for yourself"
            subtitle="A glimpse of our space, our treatments and the care behind every visit."
          />
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {media.map((item, index) => (
            <Reveal key={item.id} delay={(index % 3) * 0.12} className="h-full">
              <MediaCard item={item} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default Gallery;
