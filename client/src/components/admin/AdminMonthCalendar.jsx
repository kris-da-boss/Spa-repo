import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { toDateKey, fromDateKey, formatMonthYear } from "../../utils/dates.js";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// A month at a glance: each day shows how many bookings it has.
//   month:     a Date for the 1st of the month being shown
//   overview:  { counts, blockedTimeDays, closedDates, today } from the server (or null while loading)
function AdminMonthCalendar({ month, onMonthChange, selected, onSelect, overview }) {
  const year = month.getFullYear();
  const m = month.getMonth();

  const leadingBlanks = (new Date(year, m, 1).getDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, m, i + 1)),
  ];

  const arrow =
    "flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 transition hover:bg-beige focus:outline-none focus-visible:ring-2 focus-visible:ring-gold";

  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" className={arrow} aria-label="Previous month" onClick={() => onMonthChange(new Date(year, m - 1, 1))}>
          <LuChevronLeft size={20} />
        </button>
        <h2 className="font-display text-2xl font-semibold" aria-live="polite">
          {formatMonthYear(month)}
        </h2>
        <button type="button" className={arrow} aria-label="Next month" onClick={() => onMonthChange(new Date(year, m + 1, 1))}>
          <LuChevronRight size={20} />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase tracking-wide text-sage-dark sm:gap-2">
        {weekdays.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div className="mt-2 grid grid-cols-7 gap-1 sm:gap-2">
        {cells.map((date, index) => {
          if (!date) return <span key={`blank-${index}`} />;

          const key = toDateKey(date);
          const count = overview?.counts?.[key] ?? 0;
          const closed = overview?.closedDates?.includes(key) ?? false;
          const hasBlock = overview?.blockedTimeDays?.includes(key) ?? false;
          const isSelected = key === selected;
          const isToday = key === overview?.today;

          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}${count ? `, ${count} bookings` : ""}${closed ? ", closed" : ""}`}
              onClick={() => onSelect(key)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:text-base ${
                isSelected
                  ? "bg-sage-dark text-warm-white shadow"
                  : closed
                  ? "bg-stone-200/70 text-brown/50"
                  : "bg-beige/60 hover:bg-sage/30"
              } ${isToday && !isSelected ? "ring-2 ring-gold" : ""}`}
            >
              {date.getDate()}
              {count > 0 && (
                <span
                  className={`mt-0.5 rounded-full px-1.5 text-[10px] font-bold leading-4 ${
                    isSelected ? "bg-warm-white text-sage-dark" : "bg-sage-dark text-warm-white"
                  }`}
                >
                  {count}
                </span>
              )}
              {hasBlock && (
                <span
                  aria-hidden="true"
                  className={`absolute right-1 top-1 h-2 w-2 rounded-full ${isSelected ? "bg-warm-white" : "bg-brown"}`}
                />
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs">
        Numbers show bookings. Grey days are closed. A dark dot means some time is blocked off.
      </p>
    </div>
  );
}

export default AdminMonthCalendar;
