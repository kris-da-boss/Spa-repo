import { FaStar, FaQuoteLeft } from "react-icons/fa6";
import Container from "./Container.jsx";
import SectionHeading from "./SectionHeading.jsx";
import Reveal from "./Reveal.jsx";

// SAMPLE content for development only. These are NOT real customer reviews.
// Replace with genuine feedback once the business has it.
const testimonials = [
  {
    name: "Sample Customer 1",
    treatment: "Full body massage",
    rating: 5,
    text: "The massage was exactly what I needed after a long week. I left feeling lighter and completely relaxed.",
  },
  {
    name: "Sample Customer 2",
    treatment: "Facial treatment",
    rating: 5,
    text: "A calm, clean space and a lovely, attentive therapist. My skin felt fresh and glowing afterwards.",
  },
  {
    name: "Sample Customer 3",
    treatment: "Aromatherapy",
    rating: 5,
    text: "Booking was easy and the whole visit felt unhurried. I'm already planning my next appointment.",
  },
];

function Testimonials() {
  return (
    <section className="py-20">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Testimonials"
            title="Kind words from our guests"
          />
          <p className="mx-auto mt-4 w-fit rounded-full border border-gold/50 bg-beige px-4 py-1 text-sm">
            Sample testimonials shown for demonstration only
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, index) => (
            <Reveal key={t.name} delay={index * 0.15} className="h-full">
              <figure className="flex h-full flex-col rounded-2xl border border-gold/30 bg-warm-white p-6">
                <FaQuoteLeft className="text-gold" size={22} />

                <div
                  className="mt-4 flex gap-1 text-gold"
                  role="img"
                  aria-label={`${t.rating} out of 5 stars`}
                >
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <FaStar key={i} size={16} />
                  ))}
                </div>

                <blockquote className="mt-4 flex-1">{t.text}</blockquote>

                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-dark font-semibold text-warm-white">
                    {t.name.slice(-1)}
                  </span>
                  <span>
                    <span className="block font-semibold">{t.name}</span>
                    <span className="block text-sm">{t.treatment}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default Testimonials;
