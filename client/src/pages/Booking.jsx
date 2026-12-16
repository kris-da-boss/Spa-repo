import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LuArrowLeft, LuArrowRight } from "react-icons/lu";
import Container from "../components/Container.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import Button from "../components/Button.jsx";
import BookingStepper, { bookingSteps } from "../components/booking/BookingStepper.jsx";
import StepService from "../components/booking/StepService.jsx";
import BookingSummary from "../components/booking/BookingSummary.jsx";
import { findService } from "../data/services.js";

function Booking() {
  // If the visitor came from a service page, the address looks like
  // /booking?service=pedicure, so we can pre-select that treatment.
  const [searchParams] = useSearchParams();
  const fromAddress = searchParams.get("service");
  const startingService = findService(fromAddress) ? fromAddress : null;

  // Which step we are on (1 to 5)
  const [step, setStep] = useState(1);

  // Everything the visitor has chosen so far
  const [booking, setBooking] = useState({
    serviceSlug: startingService,
    date: null,
    time: null,
  });

  const update = (changes) => setBooking((b) => ({ ...b, ...changes }));

  const service = findService(booking.serviceSlug);

  // Can the visitor move on from the current step?
  const canContinue = step === 1 ? Boolean(booking.serviceSlug) : false;

  return (
    <main className="py-16">
      <Container>
        <SectionHeading
          eyebrow="Book online"
          title="Book an Appointment"
          subtitle="A few quick steps and your time is reserved."
        />

        <div className="mx-auto mt-10 max-w-3xl">
          <BookingStepper current={step} />
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_340px]">
          {/* Left: the current step */}
          <div className="rounded-2xl border border-gold/30 bg-warm-white p-6 md:p-8">
            {step === 1 && (
              <StepService
                selected={booking.serviceSlug}
                onSelect={(slug) => update({ serviceSlug: slug })}
              />
            )}

            {step > 1 && (
              <div className="py-10 text-center">
                <h2 className="font-display text-3xl font-semibold">
                  Step {step}: {bookingSteps[step - 1]}
                </h2>
                <p className="mt-3">This step is built in the next task.</p>
              </div>
            )}

            {/* Back and Next */}
            <div className="mt-8 flex items-center justify-between gap-4">
              {step > 1 ? (
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={() => setStep(step - 1)}
                >
                  <LuArrowLeft size={18} />
                  Back
                </Button>
              ) : (
                <span />
              )}

              <Button
                className="gap-2"
                disabled={!canContinue}
                onClick={() => setStep(step + 1)}
              >
                Continue
                <LuArrowRight size={18} />
              </Button>
            </div>
          </div>

          {/* Right: live summary */}
          <div className="lg:sticky lg:top-24">
            <BookingSummary
              service={service}
              date={booking.date}
              time={booking.time}
            />
          </div>
        </div>
      </Container>
    </main>
  );
}

export default Booking;
