import { useState } from "react";
import { FaStar, FaQuoteLeft, FaQuoteRight } from "react-icons/fa6";
import Container from "./Container.jsx";
import SectionHeading from "./SectionHeading.jsx";
import Reveal from "./Reveal.jsx";

// DEMO content: placeholder names, photos and text for the portfolio version.
// Before launching for a real client, replace them with genuine customer
// feedback (with the customer's permission).
// Photos live in client/public/images/testimonials/ and are used as
// /images/testimonials/<file>.
const testimonials = [
  {
    name: "Amaka O.",
    photo: "/images/testimonials/amaka.jpg",
    treatment: "Full body massage",
    rating: 5,
    text: "The massage was exactly what I needed after a long week. I left feeling lighter and completely relaxed.",
  },
  {
    name: "Zainab M.",
    photo: "/images/testimonials/zainab.jpg",
    treatment: "Facial treatment",
    rating: 5,
    text: "A calm, clean space and a lovely, attentive therapist. My skin felt fresh and glowing afterwards.",
  },
  {
    name: "Tolu A.",
    photo: "/images/testimonials/tolu.jpg",
    treatment: "Aromatherapy",
    rating: 5,
    text: "Booking was easy and the whole visit felt unhurried. I'm already planning my next appointment.",
  },
];

// Shows the customer's photo. If the photo is missing or can't load, it falls
// back to a circle with their first letter so the card never looks broken.
function Avatar({ name, photo }) {
  const [failed, setFailed] = useState(false);

  if (!photo || failed) {
    return (
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sage-dark font-semibold text-warm-white">
        {name.charAt(0)}
      </span>
    );
  }

  return (
    <img
      src={photo}
      alt={name}
      width="48"
      height="48"
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-12 w-12 shrink-0 rounded-full border-2 border-gold/60 object-cover"
    />
  );
}

function Testimonials() {
  return (
    <section className="py-20">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Testimonials"
            title="Kind words from our guests"
          />
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, index) => (
            <Reveal key={t.name} delay={index * 0.15} className="h-full">
              <figure className="flex h-full flex-col rounded-2xl border border-gold/30 bg-warm-white p-6">
                <FaQuoteLeft className="text-gold" size={22} />

                <blockquote className="mt-3 flex-1">{t.text}</blockquote>

                <FaQuoteRight className="ml-auto mt-3 text-gold" size={22} />

                <figcaption className="mt-5 flex items-center gap-3 border-t border-gold/30 pt-5">
                  <Avatar name={t.name} photo={t.photo} />
                  <span>
                    <span className="block font-semibold">{t.name}</span>
                    <span className="block text-sm">{t.treatment}</span>
                    <span
                      className="mt-1 flex gap-1 text-gold"
                      role="img"
                      aria-label={`${t.rating} out of 5 stars`}
                    >
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <FaStar key={i} size={13} />
                      ))}
                    </span>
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
