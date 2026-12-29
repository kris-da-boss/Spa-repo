import { useState } from "react";
import { useDocumentTitle } from "../hooks/useDocumentTitle.js";
import { useLocation } from "react-router-dom";
import {
  LuSearch,
  LuLoader,
  LuTriangleAlert,
  LuCircleCheck,
  LuPhone,
} from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa6";
import Container from "../components/Container.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import Button from "../components/Button.jsx";
import FormField from "../components/booking/FormField.jsx";
import { lookupBooking, cancelBooking } from "../services/bookingApi.js";
import { formatLongDate, formatTimeRange } from "../utils/dates.js";
import { formatPrice } from "../utils/format.js";
import { statusLabels } from "../utils/status.js";
import { business } from "../config/business.js";

// Turn whatever went wrong into a sentence the visitor can act on
function explain(err) {
  if (err.status === 404) return err.message;
  if (err.status === 429) return err.message;
  if (err.status === 400) {
    return Object.values(err.errors || {})[0] || "Please check your details.";
  }
  return "Sorry, something went wrong. Please try again.";
}

function ManageBooking() {
  useDocumentTitle("Manage your booking");
  // The confirmation page can pass the reference and email so nothing is retyped
  const prefill = useLocation().state || {};

  const [reference, setReference] = useState(prefill.reference || "");
  const [email, setEmail] = useState(prefill.email || "");
  const [booking, setBooking] = useState(null);
  const [phase, setPhase] = useState("idle"); // idle, searching, cancelling
  const [error, setError] = useState(null);
  const [confirming, setConfirming] = useState(false); // "Are you sure?" showing
  const [justCancelled, setJustCancelled] = useState(false);

  const handleSearch = async (event) => {
    event.preventDefault();
    setPhase("searching");
    setError(null);
    setJustCancelled(false);
    setConfirming(false);

    try {
      setBooking(await lookupBooking({ reference, email }));
    } catch (err) {
      setBooking(null);
      setError(explain(err));
    } finally {
      setPhase("idle");
    }
  };

  const handleCancel = async () => {
    setPhase("cancelling");
    setError(null);

    try {
      setBooking(await cancelBooking({ reference, email }));
      setJustCancelled(true);
    } catch (err) {
      setError(err.status === 403 || err.status === 409 ? err.message : explain(err));
    } finally {
      setConfirming(false);
      setPhase("idle");
    }
  };

  const startAgain = () => {
    setBooking(null);
    setJustCancelled(false);
    setError(null);
    setReference("");
    setEmail("");
  };

  const rows = booking && [
    ["Name", booking.customer.name],
    ["Treatment", booking.service.name],
    ["Date", formatLongDate(booking.date)],
    ["Time", formatTimeRange(booking.time, booking.service.duration)],
    ["Total", `${formatPrice(booking.service.price)} (pay at the spa)`],
  ];

  const isActive = booking && ["pending", "confirmed"].includes(booking.status);

  return (
    <main className="py-16">
      <Container className="max-w-2xl">
        <SectionHeading
          eyebrow="Your appointment"
          title="Manage your booking"
          subtitle="Enter your booking reference and the email address you booked with."
        />

        {/* ---- Find form ---- */}
        {!booking && (
          <form
            onSubmit={handleSearch}
            className="mt-10 space-y-5 rounded-2xl border border-gold/30 bg-warm-white p-6 md:p-8"
          >
            <FormField
              label="Booking reference"
              name="reference"
              placeholder="SPA-K7M2QX"
              autoComplete="off"
              autoCapitalize="characters"
              value={reference}
              onChange={setReference}
              maxLength={12}
              hint="You'll find it on your confirmation page."
            />
            <FormField
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={setEmail}
              maxLength={120}
            />

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-red-700 bg-red-50 p-4 text-red-800"
              >
                <LuTriangleAlert className="mt-0.5 shrink-0" size={20} />
                <p>{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full gap-2"
              disabled={phase === "searching" || !reference.trim() || !email.trim()}
            >
              {phase === "searching" ? (
                <>
                  <LuLoader className="animate-spin" size={18} />
                  Searching...
                </>
              ) : (
                <>
                  <LuSearch size={18} />
                  Find my booking
                </>
              )}
            </Button>
          </form>
        )}

        {/* ---- Booking found ---- */}
        {booking && (
          <div className="mt-10 rounded-3xl border border-gold/40 bg-warm-white p-6 md:p-8">
            {justCancelled && (
              <div
                role="status"
                className="mb-6 flex items-start gap-3 rounded-2xl border border-sage-dark bg-beige p-4"
              >
                <LuCircleCheck className="mt-0.5 shrink-0 text-sage-dark" size={22} />
                <p>
                  <strong>Your booking has been cancelled.</strong> Your time has
                  been released. We hope to see you another time.
                </p>
              </div>
            )}

            <div className="flex flex-col items-center gap-3 border-b border-gold/30 pb-6 text-center">
              <p className="text-sm">Booking reference</p>
              <p className="font-mono text-3xl font-semibold tracking-widest">
                {booking.reference}
              </p>
              <span
                className={`rounded-full px-4 py-1 text-sm font-semibold ${
                  booking.status === "cancelled"
                    ? "bg-red-50 text-red-800"
                    : "bg-beige text-sage-dark"
                }`}
              >
                {statusLabels[booking.status]}
              </span>
            </div>

            <dl className="mt-4 divide-y divide-gold/20">
              {rows.map(([label, value]) => (
                <div key={label} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4">
                  <dt className="text-sm sm:w-32 sm:shrink-0">{label}</dt>
                  <dd className="min-w-0 break-words font-semibold">{value}</dd>
                </div>
              ))}
            </dl>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-3 rounded-2xl border border-red-700 bg-red-50 p-4 text-red-800"
              >
                <LuTriangleAlert className="mt-0.5 shrink-0" size={20} />
                <p>{error}</p>
              </div>
            )}

            {/* Can cancel */}
            {booking.canCancel && !confirming && (
              <div className="mt-6 text-center">
                <Button variant="outline" onClick={() => setConfirming(true)}>
                  Cancel this booking
                </Button>
                <p className="mt-3 text-sm">
                  You can cancel online up to {booking.cancellationNoticeHours} hours
                  before your appointment.
                </p>
              </div>
            )}

            {/* Are you sure? */}
            {booking.canCancel && confirming && (
              <div className="mt-6 rounded-2xl border border-gold/40 bg-beige/60 p-5 text-center">
                <p className="font-semibold">Cancel this appointment?</p>
                <p className="mt-1 text-sm">This cannot be undone.</p>
                <div className="mt-4 flex flex-col justify-center gap-3 sm:flex-row">
                  <Button
                    onClick={handleCancel}
                    disabled={phase === "cancelling"}
                    className="gap-2"
                  >
                    {phase === "cancelling" ? (
                      <>
                        <LuLoader className="animate-spin" size={18} />
                        Cancelling...
                      </>
                    ) : (
                      "Yes, cancel it"
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setConfirming(false)}
                    disabled={phase === "cancelling"}
                  >
                    Keep my booking
                  </Button>
                </div>
              </div>
            )}

            {/* Active but too close to cancel online */}
            {isActive && !booking.canCancel && (
              <div className="mt-6 rounded-2xl border border-gold/40 bg-beige/60 p-5 text-center">
                <p>
                  {booking.cancelBlockedReason === "too-late"
                    ? `Online changes close ${booking.cancellationNoticeHours} hours before your appointment. To cancel or reschedule, please contact us.`
                    : "This appointment can no longer be changed online. Please contact us."}
                </p>
                <div className="mt-4 flex flex-col justify-center gap-3 sm:flex-row">
                  <Button href={business.phoneLink} className="gap-2">
                    <LuPhone size={18} />
                    Call us
                  </Button>
                  <Button
                    href={business.whatsappLink}
                    target="_blank"
                    rel="noreferrer"
                    variant="outline"
                    className="gap-2"
                  >
                    <FaWhatsapp size={20} />
                    WhatsApp
                  </Button>
                </div>
              </div>
            )}

            {/* Cancelled: offer a fresh start */}
            {booking.status === "cancelled" && (
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Button to="/booking">Book a new appointment</Button>
                <Button variant="outline" onClick={startAgain}>
                  Look up another booking
                </Button>
              </div>
            )}

            {booking.status !== "cancelled" && (
              <p className="mt-6 text-center">
                <button
                  type="button"
                  onClick={startAgain}
                  className="text-sm font-medium text-sage-dark hover:underline"
                >
                  Look up a different booking
                </button>
              </p>
            )}
          </div>
        )}

        <p className="mt-8 text-center text-sm">
          Need to change your date or time? Cancel and book a new time, or
          contact us and we'll move it for you.
        </p>
      </Container>
    </main>
  );
}

export default ManageBooking;
