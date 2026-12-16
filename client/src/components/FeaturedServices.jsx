import Container from "./Container.jsx";
import SectionHeading from "./SectionHeading.jsx";
import Reveal from "./Reveal.jsx";
import ServiceCard from "./ServiceCard.jsx";
import Button from "./Button.jsx";
import { services } from "../data/services.js";

function FeaturedServices() {
  // Only the services marked `featured: true` in data/services.js
  const featured = services.filter((s) => s.featured);

  return (
    <section className="pb-20">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Popular treatments"
            title="Our featured services"
            subtitle="A taste of what our guests love most. Every treatment is private, unhurried and tailored to you."
          />
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((service, index) => (
            <Reveal key={service.slug} delay={index * 0.12} className="h-full">
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-12 text-center">
          <Button to="/services" variant="outline">
            View all services
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}

export default FeaturedServices;
