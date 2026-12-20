import Container from "./Container.jsx";
import SectionHeading from "./SectionHeading.jsx";
import Reveal from "./Reveal.jsx";
import ServiceCard from "./ServiceCard.jsx";
import ServicesState from "./ServicesState.jsx";
import Button from "./Button.jsx";
import { useServices } from "../context/ServicesContext.jsx";

function FeaturedServices() {
  const { services } = useServices();

  // Only the services marked `featured` in the database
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

        <div className="mt-12">
          <ServicesState variant="cards">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((service, index) => (
                <Reveal
                  key={service.slug}
                  delay={index * 0.12}
                  className="h-full"
                >
                  <ServiceCard service={service} />
                </Reveal>
              ))}
            </div>
          </ServicesState>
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
