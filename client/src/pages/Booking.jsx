import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LuArrowLeft, LuArrowRight } from "react-icons/lu";
import Container from "../components/Container.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import Button from "../components/Button.jsx";
import BookingStepper, { bookingSteps } from "../components/booking/BookingStepper.jsx";
import StepService from "../components/booking/StepService.jsx";
import StepDate from "../components/booking/StepDate.jsx";
import StepTime from "../components/booking/StepTime.jsx";
import StepDetails from "../components/booking/StepDetails.jsx";
import BookingSummary from "../components/booking/BookingSummary.jsx";
import { findService } from "../data/services.js";
import { formatLongDate, formatTimeRange } from "../utils/dates.js";
import { validateCustomer } from "../utils/validation.js";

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
    date: null, // a date key like "2026-12-18"
    time: null,
    customer: { name: "", email: "", phone: "", notes: "" },
  });

  // Becomes true if the visitor presses Continue while the form has problems
  const [showAllErrors, setShowAllErrors] = useState(false);

  const update = (changes) => setBooking((b) => ({ ...b, ...changes }));
  const updateCustomer = (changes) =>
    setBooking((b) => ({ ...b, customer: { ...b.customer, ...changes } }));

  const service = findService(booking.serviceSlug);

  // Can the visitor move on from the current step?
  const canContinue =
    step === 1
      ? Boolean(booking.serviceSlug)
      : step === 2
      ? Boolean(booking.date)
      : step === 3
      ? Boolean(booking.time)
      : step === 4
      ? true // the form explains its own problems when Continue is pressed
      : false;

  const handleContinue = () => {
    if (step === 4) {
      const problems = validateCustomer(booking.customer);
      if (Object.keys(problems).length > 0) {
        setShowAllErrors(true);
        return;
      }
    }
    setStep(step + 1);
  };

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

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Left: the current step */}
          <div className="min-w-0 rounded-2xl border border-gold/30 bg-warm-white p-4 sm:p-5 md:p-8">
            {step === 1 && (
              <StepService
                selected={booking.serviceSlug}
                // A different treatment can have a different length, so clear any chosen time
                onSelect={(slug) => update({ serviceSlug: slug, time: null })}
              />
            )}

            {step === 2 && (
              <StepDate
                selected={booking.date}
                // A new date means any earlier time no longer applies
                onSelect={(date) => update({ date, time: null })}
              />
            )}

            {step === 3 && (
              <StepTime
                service={service}
                date={booking.date}
                selected={booking.time}
                onSelect={(time) => update({ time })}
              />
            )}

            {step === 4 && (
              <StepDetails
                customer={booking.customer}
                onChange={updateCustomer}
                showAllErrors={showAllErrors}
              />
            )}

            {step > 4 && (
              <div className="py-10 text-center">
                <h2 className="font-display text-3xl font-semibold">
                  Step {step}: {bookingSteps[step - 1]}
                </h2>
                <p className="mt-3">This step is built in the next task.</p>
              </div>
            )}

            {/* Back and Next */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              {step > 1 ? (
                <Button
                  variant="outline"
                  className="gap-2 !px-5 sm:!px-8"
                  onClick={() => setStep(step - 1)}
                >
                  <LuArrowLeft size={18} />
                  Back
                </Button>
              ) : (
                <span />
              )}

              <Button
                className="ml-auto gap-2 !px-5 sm:!px-8"
                disabled={!canContinue}
                onClick={handleContinue}
              >
                {step === 4 ? "Review booking" : "Continue"}
                <LuArrowRight size={18} />
              </Button>
            </div>
          </div>

          {/* Right: live summary */}
          <div className="min-w-0 lg:sticky lg:top-24">
            <BookingSummary
              service={service}
              date={booking.date ? formatLongDate(booking.date) : null}
              time={booking.time && service ? formatTimeRange(booking.time, service.duration) : null}
            />
          </div>
        </div>
      </Container>
    </main>
  );
}

export default Booking;
