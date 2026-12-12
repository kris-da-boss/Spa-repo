import { LuCalendarCheck } from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa6";
import Container from "./Container.jsx";
import Button from "./Button.jsx";
import Reveal from "./Reveal.jsx";
import { business } from "../config/business.js";

function CallToAction() {
  return (
    <section className="pb-20">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-gold/60 bg-sage-dark px-6 py-16 text-center text-warm-white">
            {/* Decorative glows */}
            <div
              aria-hidden="true"
              className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-gold/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-sage/40 blur-3xl"
            />

            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-display text-4xl font-semibold md:text-5xl">
                Ready to unwind?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-lg">
                Choose your treatment, pick a time that suits you and let us
                take care of the rest.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Button to="/booking" variant="light" className="w-full gap-2 sm:w-auto">
                  <LuCalendarCheck size={18} />
                  Book an Appointment
                </Button>
                <Button
                  href={business.whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  variant="outline-light"
                  className="w-full gap-2 sm:w-auto"
                >
                  <FaWhatsapp size={20} />
                  Chat on WhatsApp
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export default CallToAction;
