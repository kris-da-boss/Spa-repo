import { useState } from "react";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { useNavigate, useSearchParams } from "react-router-dom";
import { LuArrowLeft, LuArrowRight, LuLoader, LuCheck } from "react-icons/lu";
import Container from "../components/Container.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import Button from "../components/Button.jsx";
import BookingStepper from "../components/booking/BookingStepper.jsx";
import StepService from "../components/booking/StepService.jsx";
import StepDate from "../components/booking/StepDate.jsx";
import StepTime from "../components/booking/StepTime.jsx";
import StepDetails from "../components/booking/StepDetails.jsx";
import StepReview from "../components/booking/StepReview.jsx";
import BookingSummary from "../components/booking/BookingSummary.jsx";
import ServicesState from "../components/ServicesState.jsx";
import { useServices } from "../context/ServicesContext.jsx";
import { useBookingSettings } from "../hooks/useBookingSettings.js";
import { formatLongDate, formatTimeRange } from "../utils/dates.js";
import { validateCustomer } from "../utils/validation.js";
import { createBooking } from "../services/bookingApi.js";

function Booking() {
  useDocumentTitle("Book an appointment");
  // If the visitor came from a service page, the address looks like
  // /booking?service=pedicure, so we can pre-select that treatment.
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { status, findService } = useServices();
  const settingsState = useBookingSettings(); // calendar rules from the server
  const fromAddress = searchParams.get("service");

  // Which step we are on (1 to 5)
  const [step, setStep] = useState(1);

  // Everything the visitor has chosen so far
  const [booking, setBooking] = useState({
    serviceSlug: fromAddress, // checked against the real list once it has loaded
    date: null, // a date key like "2026-12-18"
    time: null,
    customer: { name: "", email: "", phone: "", notes: "" },
  });

  // Becomes true if the visitor presses Continue while the form has problems
  const [showAllErrors, setShowAllErrors] = useState(false);

  // Sending the booking
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  // A message shown on the time step, e.g. "that time was just taken"
  const [slotNotice, setSlotNotice] = useState(null);

  const update = (changes) => setBooking((b) => ({ ...b, ...changes }));
  const updateCustomer = (changes) =>
    setBooking((b) => ({ ...b, customer: { ...b.customer, ...changes } }));

  const service = findService(booking.serviceSlug);

  // Wait for the treatments to arrive from the server
  if (status !== "ready") {
    return (
      <main className="py-16">
        <Container>
          <SectionHeading
            eyebrow="Book online"
            title="Book an Appointment"
            subtitle="A few quick steps and your time is reserved."
          />
          <div className="mt-10">
            <ServicesState variant="list" />
          </div>
        </Container>
      </main>
    );
  }

  // Can the visitor move on from the current step?
  const canContinue =
    step === 1
      ? Boolean(service) // a real treatment is chosen
      : step === 2
      ? Boolean(booking.date)
      : step === 3
      ? Boolean(booking.time)
      : step === 4
      ? true // the form explains its own problems when Continue is pressed
      : step === 5
      ? !submitting
      : false;

  // Send the booking, then show the confirmation page
  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await createBooking({
        serviceSlug: booking.serviceSlug,
        date: booking.date,
        time: booking.time,
        customer: booking.customer,
      });
      navigate("/booking/confirmation", {
        state: { booking: result },
        replace: true, // so the Back button doesn't return to a finished booking
      });
    } catch (err) {
      if (err.status === 409 && err.code === "SLOT_UNAVAILABLE") {
        // Someone else took this time a moment ago. Send the visitor back
        // to choose again, with their other details kept.
        update({ time: null });
        setSlotNotice(err.message);
        setStep(3);
      } else if (err.status === 429) {
        // Too many bookings held, or too many attempts: the server explains
        setSubmitError(err.message);
      } else if (err.status === 400) {
        // The server did not like a detail. Show its first explanation.
        const first = Object.values(err.errors || {})[0];
        setSubmitError(first || "Some of your details need fixing. Please go back and check them.");
      } else {
        setSubmitError(
          "Sorry, something went wrong and your booking was not sent. Please try again."
        );
      }
      setSubmitting(false);
    }
  };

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
                settingsState={settingsState}
                // A new date means any earlier time no longer applies
                onSelect={(date) => update({ date, time: null })}
              />
            )}

            {step === 3 && (
              <StepTime
                service={service}
                date={booking.date}
                selected={booking.time}
                notice={slotNotice}
                onSelect={(time) => {
                  update({ time });
                  if (time) setSlotNotice(null);
                }}
              />
            )}

            {step === 4 && (
              <StepDetails
                customer={booking.customer}
                onChange={updateCustomer}
                showAllErrors={showAllErrors}
              />
            )}

            {step === 5 && (
              <StepReview
                service={service}
                booking={booking}
                onEdit={(n) => setStep(n)}
                error={submitError}
              />
            )}

            {/* Back and Next */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              {step > 1 ? (
                <Button
                  variant="outline"
                  className="gap-2 !px-5 sm:!px-8"
                  disabled={submitting}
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
                onClick={step === 5 ? handleSubmit : handleContinue}
              >
                {step === 5 ? (
                  submitting ? (
                    <>
                      <LuLoader className="animate-spin" size={18} />
                      Sending...
                    </>
                  ) : (
                    <>
                      <LuCheck size={18} />
                      Confirm booking
                    </>
                  )
                ) : (
                  <>
                    {step === 4 ? "Review booking" : "Continue"}
                    <LuArrowRight size={18} />
                  </>
                )}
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
