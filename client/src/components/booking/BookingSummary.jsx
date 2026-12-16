import { LuSparkles, LuCalendar, LuClock, LuBanknote } from "react-icons/lu";
import { formatPrice, formatDuration } from "../../utils/format.js";

// The "Your booking" box that fills in as the visitor makes choices.
function BookingSummary({ service, date, time }) {
  const rows = [
    {
      Icon: LuSparkles,
      label: "Treatment",
      value: service
        ? `${service.name} (${formatDuration(service.duration)})`
        : null,
    },
    { Icon: LuCalendar, label: "Date", value: date },
    { Icon: LuClock, label: "Time", value: time },
  ];

  return (
    <aside className="rounded-2xl border border-gold/40 bg-warm-white p-6">
      <h2 className="font-display text-2xl font-semibold">Your booking</h2>

      <ul className="mt-4 space-y-4">
        {rows.map(({ Icon, label, value }) => (
          <li key={label} className="flex items-start gap-3">
            <Icon className="mt-1 shrink-0 text-sage-dark" size={18} />
            <span>
              <span className="block text-sm">{label}</span>
              <span className={`block ${value ? "font-semibold" : "opacity-60"}`}>
                {value || "Not chosen yet"}
              </span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex items-center justify-between border-t border-gold/30 pt-4">
        <span className="inline-flex items-center gap-2">
          <LuBanknote className="text-sage-dark" size={18} />
          Total
        </span>
        <span className="text-xl font-semibold">
          {service ? formatPrice(service.price) : "—"}
        </span>
      </div>
      <p className="mt-2 text-xs">Payment is made at the spa.</p>
    </aside>
  );
}

export default BookingSummary;
