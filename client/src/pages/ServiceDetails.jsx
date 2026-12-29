import { Link, useParams } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import {
  LuArrowLeft,
  LuCheck,
  LuClock,
  LuBanknote,
  LuCalendarCheck,
  LuImage,
} from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa6";
import Container from "../components/Container.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import Button from "../components/Button.jsx";
import Reveal from "../components/Reveal.jsx";
import AutoVideo from "../components/AutoVideo.jsx";
import ServiceCard from "../components/ServiceCard.jsx";
import ServicesState from "../components/ServicesState.jsx";
import { useServices } from "../context/ServicesContext.jsx";
import { formatPrice, formatDuration } from "../utils/format.js";
import { business } from "../config/business.js";

function ServiceDetails() {
  // The :slug part of the address, e.g. "pedicure" from /services/pedicure
  const { slug } = useParams();
  const { status, services, findService } = useServices();
  useDocumentTitle(status === "ready" ? findService(slug)?.name ?? "Treatment" : "Treatment");

  // Still loading (or it failed): show that, not "not found"
  if (status !== "ready") {
    return (
      <main className="py-12">
        <Container>
          <ServicesState variant="page" />
        </Container>
      </main>
    );
  }

  const service = findService(slug);

  // Unknown address, like /services/banana
  if (!service) {
    return (
      <main className="px-6 py-20 text-center">
        <h1 className="font-display text-4xl font-semibold">
          Service not found
        </h1>
        <p className="mx-auto mt-4 max-w-md text-lg">
          We couldn't find that treatment. Have a look at everything we offer.
        </p>
        <Button to="/services" className="mt-8">
          View all services
        </Button>
      </main>
    );
  }

  const related = services.filter((s) => s.slug !== service.slug).slice(0, 3);

  let media;
  if (service.video) {
    media = (
      <AutoVideo
        src={service.video}
        poster={service.poster || service.image}
        label={`${service.name} video`}
      />
    );
  } else if (service.image) {
    media = (
      <img
        src={service.image}
        alt={service.name}
        className="aspect-[4/3] w-full rounded-3xl border border-gold/40 object-cover"
      />
    );
  } else {
    media = (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-3xl border border-gold/40 bg-gradient-to-br from-beige to-sage/30 text-center">
        <LuImage size={44} className="text-sage-dark" />
        <p className="text-sm">Photo placeholder</p>
      </div>
    );
  }

  return (
    <main className="py-12">
      <Container>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 font-medium text-sage-dark hover:underline"
        >
          <LuArrowLeft size={18} />
          All services
        </Link>

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal>{media}</Reveal>

          <Reveal delay={0.15}>
            <p className="text-sm font-semibold uppercase tracking-widest text-sage-dark">
              Treatment
            </p>
            <h1 className="mt-2 font-display text-4xl font-semibold md:text-5xl">
              {service.name}
            </h1>
            <p className="mt-3 text-lg">{service.summary}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-warm-white px-4 py-2 font-semibold">
                <LuBanknote className="text-sage-dark" size={18} />
                {formatPrice(service.price)}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-warm-white px-4 py-2 font-semibold">
                <LuClock className="text-sage-dark" size={18} />
                {formatDuration(service.duration)}
              </span>
            </div>

            <p className="mt-6 text-lg">{service.description}</p>

            <h2 className="mt-8 font-display text-2xl font-semibold">
              Benefits
            </h2>
            <ul className="mt-3 space-y-3">
              {service.benefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-dark text-warm-white">
                    <LuCheck size={14} />
                  </span>
                  {b}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Button
                to={`/booking?service=${service.slug}`}
                className="gap-2"
              >
                <LuCalendarCheck size={18} />
                Book this treatment
              </Button>
              <Button
                href={business.whatsappLink}
                target="_blank"
                rel="noreferrer"
                variant="outline"
                className="gap-2"
              >
                <FaWhatsapp size={20} />
                Ask a question
              </Button>
            </div>
          </Reveal>
        </div>

        {/* What to expect */}
        <section className="mt-20">
          <Reveal>
            <SectionHeading eyebrow="Your visit" title="What to expect" />
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {service.expect.map((step, index) => (
              <Reveal key={step} delay={index * 0.12} className="h-full">
                <div className="h-full rounded-2xl border border-gold/30 bg-warm-white p-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sage-dark font-semibold text-warm-white">
                    {index + 1}
                  </span>
                  <p className="mt-4">{step}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Other treatments */}
        <section className="mt-20">
          <Reveal>
            <SectionHeading eyebrow="Explore more" title="You may also like" />
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((s, index) => (
              <Reveal key={s.slug} delay={index * 0.1} className="h-full">
                <ServiceCard service={s} />
              </Reveal>
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}

export default ServiceDetails;
