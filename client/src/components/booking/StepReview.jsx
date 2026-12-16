import { LuPencil, LuTriangleAlert } from "react-icons/lu";
import { formatLongDate, formatTimeRange } from "../../utils/dates.js";
import { formatPrice, formatDuration } from "../../utils/format.js";
import { business } from "../../config/business.js";

// One labelled line, e.g. "Date ........ Friday 18 December 2026"
function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4">
      <dt className="text-sm sm:w-32 sm:shrink-0">{label}</dt>
      <dd className="min-w-0 break-words font-semibold">{children}</dd>
    </div>
  );
}

// A heading with a "Change" button that jumps back to that step
function SectionTitle({ title, onEdit }) {
  return (
    <div className="flex items-center justify-between">
      <h3 className="font-display text-2xl font-semibold">{title}</h3>
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium text-sage-dark hover:bg-beige focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      >
        <LuPencil size={14} />
        Change
      </button>
    </div>
  );
}

// Step 5: look everything over before sending.
function StepReview({ service, booking, onEdit, error }) {
  const { date, time, customer } = booking;

  return (
    <div>
      <h2 className="font-display text-3xl font-semibold">
        Review your booking
      </h2>
      <p className="mt-2">Please check everything is right, then confirm.</p>

      <section className="mt-6 rounded-2xl border border-gold/30 bg-cream p-5">
        <SectionTitle title="Appointment" onEdit={() => onEdit(1)} />
        <dl className="mt-2 divide-y divide-gold/20">
          <Row label="Treatment">
            {service.name} ({formatDuration(service.duration)})
          </Row>
          <Row label="Date">
            <span className="flex items-center justify-between gap-3">
              {formatLongDate(date)}
              <button
                type="button"
                onClick={() => onEdit(2)}
                className="text-sm font-medium text-sage-dark hover:underline"
              >
                Change
              </button>
            </span>
          </Row>
          <Row label="Time">
            <span className="flex items-center justify-between gap-3">
              {formatTimeRange(time, service.duration)}
              <button
                type="button"
                onClick={() => onEdit(3)}
                className="text-sm font-medium text-sage-dark hover:underline"
              >
                Change
              </button>
            </span>
          </Row>
          <Row label="Total">{formatPrice(service.price)}</Row>
        </dl>
      </section>

      <section className="mt-5 rounded-2xl border border-gold/30 bg-cream p-5">
        <SectionTitle title="Your details" onEdit={() => onEdit(4)} />
        <dl className="mt-2 divide-y divide-gold/20">
          <Row label="Name">{customer.name.trim()}</Row>
          <Row label="Email">{customer.email.trim()}</Row>
          <Row label="Phone">{customer.phone.trim()}</Row>
          {customer.notes.trim() && (
            <Row label="Notes">{customer.notes.trim()}</Row>
          )}
        </dl>
      </section>

      <p className="mt-5 text-sm">
        Payment is made at the spa. {business.cancellationNote}
      </p>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-2xl border border-red-700 bg-red-50 p-4 text-red-800"
        >
          <LuTriangleAlert className="mt-0.5 shrink-0" size={20} />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
}

export default StepReview;
