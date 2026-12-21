import { useState } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import {
  toDateKey,
  fromDateKey,
  formatMonthYear,
  formatLongDate,
} from "../../utils/dates.js";
import { getDateStatus, lastBookableDate } from "../../utils/availabilityRules.js";

// Weeks start on Monday
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// A month calendar. `selected` is a date key like "2026-12-18" (or null).
// `settings` are the booking rules from the server.
function DatePicker({ selected, onSelect, settings }) {
  // "Today" comes from the spa's clock (via the server), not the phone's
  const today = fromDateKey(settings.today);

  // The first day of the month being shown
  const [viewMonth, setViewMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();

  // How many empty cells come before the 1st (Monday-first week)
  const leadingBlanks = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];

  // Stop the visitor browsing into the past or beyond the booking window
  const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const canGoBack = viewMonth > thisMonth;
  const lastDay = lastBookableDate(settings);
  const canGoForward =
    new Date(year, month + 1, 1) <= lastDay;

  const goToMonth = (offset) =>
    setViewMonth(new Date(year, month + offset, 1));

  const arrowClass =
    "flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 transition hover:bg-beige focus:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div>
      <div className="flex items-center justify-between">
        <button
          type="button"
          className={arrowClass}
          onClick={() => goToMonth(-1)}
          disabled={!canGoBack}
          aria-label="Previous month"
        >
          <LuChevronLeft size={20} />
        </button>

        <h3 className="font-display text-2xl font-semibold" aria-live="polite">
          {formatMonthYear(viewMonth)}
        </h3>

        <button
          type="button"
          className={arrowClass}
          onClick={() => goToMonth(1)}
          disabled={!canGoForward}
          aria-label="Next month"
        >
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
          const { available } = getDateStatus(date, settings);
          const isSelected = key === selected;
          const isToday = key === toDateKey(today);

          return (
            <button
              key={key}
              type="button"
              disabled={!available}
              aria-pressed={isSelected}
              aria-label={formatLongDate(key)}
              onClick={() => onSelect(key)}
              className={`flex aspect-square items-center justify-center rounded-xl text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:text-base ${
                isSelected
                  ? "bg-sage-dark text-warm-white shadow"
                  : available
                  ? "bg-beige/60 hover:bg-sage/30"
                  : "cursor-not-allowed text-brown/30 line-through"
              } ${isToday && !isSelected ? "ring-2 ring-gold" : ""}`}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-sm">
        Greyed-out dates are unavailable (closed days, holidays or past dates).
        The gold ring marks today.
      </p>
    </div>
  );
}

export default DatePicker;
