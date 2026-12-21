import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LuCheck,
  LuCopy,
  LuClock,
  LuMail,
  LuBell,
  LuMessageCircle,
} from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa6";
import Container from "../components/Container.jsx";
import Button from "../components/Button.jsx";
import { formatLongDate, formatTimeRange } from "../utils/dates.js";
import { formatPrice } from "../utils/format.js";
import { business } from "../config/business.js";

const statusLabels = {
  pending: "Pending confirmation",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
};

function BookingConfirmation() {
  // The booking arrives from the booking page through the router
  const { state } = useLocation();
  const booking = state?.booking;
  const [copied, setCopied] = useState(false);

  // Someone opened this address directly, with no booking to show
  if (!booking) {
    return (
      <main className="px-6 py-20 text-center">
        <h1 className="font-display text-4xl font-semibold">
          No booking to show
        </h1>
        <p className="mx-auto mt-4 max-w-md text-lg">
          Your confirmation appears right after you book. If you need help with
          an existing booking, please contact us.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button to="/booking">Book an appointment</Button>
          <Button to="/contact" variant="outline">
            Contact us
          </Button>
        </div>
      </main>
    );
  }

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(booking.reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Copying isn't allowed in some browsers; the code is still on screen
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello, my booking reference is ${booking.reference}.`
  );

  const rows = [
    ["Name", booking.customer.name],
    ["Treatment", booking.service.name],
    ["Date", formatLongDate(booking.date)],
    ["Time", formatTimeRange(booking.time, booking.service.duration)],
    ["Total", `${formatPrice(booking.service.price)} (pay at the spa)`],
  ];

  const nextSteps = [
    {
      Icon: LuMail,
      text: `We'll review your request and confirm it by email at ${booking.customer.email}.`,
    },
    {
      Icon: LuBell,
      text: "You'll get a reminder 24 hours before your appointment.",
    },
    {
      Icon: LuClock,
      text: business.cancellationNote,
    },
  ];

  return (
    <main className="py-16">
      <Container className="max-w-2xl">
        <div className="text-center">
          <span className="motion-safe:animate-fade-up mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-sage-dark text-warm-white shadow-lg">
            <LuCheck size={40} />
          </span>
          <h1
            className="motion-safe:animate-fade-up mt-6 font-display text-4xl font-semibold md:text-5xl"
            style={{ animationDelay: "0.15s" }}
          >
            Thank you, {booking.customer.name.trim().split(" ")[0]}!
          </h1>
          <p
            className="motion-safe:animate-fade-up mt-3 text-lg"
            style={{ animationDelay: "0.3s" }}
          >
            Your booking request has been received.
          </p>
        </div>

        <div className="mt-10 rounded-3xl border border-gold/40 bg-warm-white p-6 md:p-8">
          <div className="flex flex-col items-center gap-3 border-b border-gold/30 pb-6 text-center">
            <p className="text-sm">Booking reference</p>
            <p className="font-mono text-3xl font-semibold tracking-widest">
              {booking.reference}
            </p>
            <button
              type="button"
              onClick={copyReference}
              className="inline-flex items-center gap-2 rounded-full border border-gold/50 px-4 py-1 text-sm font-medium transition hover:bg-beige focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <LuCopy size={14} />
              {copied ? "Copied!" : "Copy reference"}
            </button>
            <span className="rounded-full bg-beige px-4 py-1 text-sm font-semibold text-sage-dark">
              {statusLabels[booking.status]}
            </span>
          </div>

          <dl className="mt-4 divide-y divide-gold/20">
            {rows.map(([label, value]) => (
              <div
                key={label}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4"
              >
                <dt className="text-sm sm:w-32 sm:shrink-0">{label}</dt>
                <dd className="min-w-0 break-words font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <section className="mt-10">
          <h2 className="font-display text-3xl font-semibold">
            What happens next
          </h2>
          <ul className="mt-5 space-y-4">
            {nextSteps.map(({ Icon, text }) => (
              <li key={text} className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-beige text-sage-dark">
                  <Icon size={20} />
                </span>
                <p className="pt-2">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-8 text-center">
          Need to cancel?{" "}
          <Link
            to="/manage-booking"
            state={{ reference: booking.reference, email: booking.customer.email }}
            className="font-semibold text-sage-dark underline"
          >
            Manage your booking
          </Link>
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button to="/">Back to home</Button>
          <Button
            href={`${business.whatsappLink}?text=${whatsappMessage}`}
            target="_blank"
            rel="noreferrer"
            variant="outline"
            className="gap-2"
          >
            <FaWhatsapp size={20} />
            Message us on WhatsApp
          </Button>
        </div>
      </Container>
    </main>
  );
}

export default BookingConfirmation;
