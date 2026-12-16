import { useState } from "react";
import { LuLeaf, LuClock, LuMapPin } from "react-icons/lu";
import Button from "./Button.jsx";
import Container from "./Container.jsx";
import { business } from "../config/business.js";

// The storefront photo lives in client/public/images/storefront.jpg
const heroPhoto = "/images/storefront.jpg";

function Hero() {
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-beige via-cream to-cream">
      {/* Soft decorative glows. Purely visual, hidden from screen readers. */}
      <div
        aria-hidden="true"
        className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-sage/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-gold/20 blur-3xl"
      />

      <Container className="relative grid items-center gap-12 py-16 lg:min-h-[85vh] lg:grid-cols-2 lg:py-20">
        {/* Text side: centred on phones, left-aligned on large screens */}
        <div className="text-center lg:text-left">
          <p className="motion-safe:animate-fade-up inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-sage-dark">
            <LuLeaf size={18} />
            {business.tagline}
          </p>

          <h1
            className="motion-safe:animate-fade-up mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl md:text-6xl xl:text-7xl"
            style={{ animationDelay: "0.15s" }}
          >
            Your sanctuary of calm in the heart of Abuja
          </h1>

          <p
            className="motion-safe:animate-fade-up mx-auto mt-6 max-w-xl text-lg md:text-xl lg:mx-0"
            style={{ animationDelay: "0.3s" }}
          >
            Unwind with massages, facials and body treatments delivered by
            caring professionals in a peaceful, beautifully kept space.
          </p>

          <div
            className="motion-safe:animate-fade-up mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start"
            style={{ animationDelay: "0.45s" }}
          >
            <Button to="/booking" className="w-full sm:w-auto">
              Book an Appointment
            </Button>
            <Button to="/services" variant="outline" className="w-full sm:w-auto">
              Explore Services
            </Button>
          </div>

          <div
            className="motion-safe:animate-fade-up mt-10 flex flex-col items-center gap-3 text-sm sm:flex-row sm:justify-center sm:gap-8 lg:justify-start"
            style={{ animationDelay: "0.6s" }}
          >
            <span className="inline-flex items-center gap-2">
              <LuClock className="text-sage-dark" size={18} />
              {business.hours}
            </span>
            <span className="inline-flex items-center gap-2">
              <LuMapPin className="text-sage-dark" size={18} />
              {business.address}
            </span>
          </div>
        </div>

        {/* Photo side: sits below the text on phones, beside it on large screens */}
        {!photoFailed && (
          <div
            className="motion-safe:animate-fade-up"
            style={{ animationDelay: "0.3s" }}
          >
            <img
              src={heroPhoto}
              alt="The entrance of Serenity Wellness and Relaxation, warmly lit at dusk"
              width="1400"
              height="788"
              fetchPriority="high"
              onError={() => setPhotoFailed(true)}
              className="w-full rounded-3xl border border-gold/50 object-cover shadow-2xl"
            />
          </div>
        )}
      </Container>
    </section>
  );
}

export default Hero;
