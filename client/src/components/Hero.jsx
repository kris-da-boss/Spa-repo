import { LuLeaf, LuClock, LuMapPin } from "react-icons/lu";
import Button from "./Button.jsx";
import Container from "./Container.jsx";
import { business } from "../config/business.js";

function Hero() {
  return (
    <section className="relative flex min-h-[85vh] items-center overflow-hidden bg-gradient-to-b from-beige via-cream to-cream">
      {/* Soft decorative glows. Purely visual, hidden from screen readers. */}
      <div
        aria-hidden="true"
        className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-sage/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-gold/20 blur-3xl"
      />

      <Container className="relative py-20 text-center">
        <p className="motion-safe:animate-fade-up inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-sage-dark">
          <LuLeaf size={18} />
          {business.tagline}
        </p>

        <h1
          className="motion-safe:animate-fade-up mx-auto mt-4 max-w-3xl font-display text-5xl font-semibold leading-tight md:text-7xl"
          style={{ animationDelay: "0.15s" }}
        >
          Your sanctuary of calm in the heart of Abuja
        </h1>

        <p
          className="motion-safe:animate-fade-up mx-auto mt-6 max-w-xl text-lg md:text-xl"
          style={{ animationDelay: "0.3s" }}
        >
          Unwind with massages, facials and body treatments delivered by caring
          professionals in a peaceful, beautifully kept space.
        </p>

        <div
          className="motion-safe:animate-fade-up mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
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
          className="motion-safe:animate-fade-up mt-12 flex flex-col items-center justify-center gap-3 text-sm sm:flex-row sm:gap-8"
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
      </Container>
    </section>
  );
}

export default Hero;
