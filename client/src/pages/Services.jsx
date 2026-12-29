import { FaWhatsapp } from "react-icons/fa6";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import Container from "../components/Container.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import ServiceCard from "../components/ServiceCard.jsx";
import ServicesState from "../components/ServicesState.jsx";
import Button from "../components/Button.jsx";
import Reveal from "../components/Reveal.jsx";
import { useServices } from "../context/ServicesContext.jsx";
import { business } from "../config/business.js";

function Services() {
  useDocumentTitle("Services");
  const { services } = useServices();

  return (
    <main className="py-16">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Our treatments"
            title="Spa Services"
            subtitle="Choose the treatment that suits you. Every session is unhurried, private and tailored to your comfort."
          />
        </Reveal>

        <div className="mt-12">
          <ServicesState variant="cards">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service, index) => (
                <Reveal
                  key={service.slug}
                  delay={(index % 3) * 0.1}
                  className="h-full"
                >
                  <ServiceCard service={service} />
                </Reveal>
              ))}
            </div>
          </ServicesState>
        </div>

        <Reveal className="mt-16 text-center">
          <p className="text-lg">Not sure which treatment is right for you?</p>
          <Button
            href={business.whatsappLink}
            target="_blank"
            rel="noreferrer"
            variant="outline"
            className="mt-4 gap-2"
          >
            <FaWhatsapp size={20} />
            Ask us on WhatsApp
          </Button>
        </Reveal>
      </Container>
    </main>
  );
}

export default Services;
