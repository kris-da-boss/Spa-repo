import { useEffect, useState } from "react";
import { LuLoader, LuCalendarX } from "react-icons/lu";
import { getSlotsForDate } from "../../data/availability.js";
import {
  formatLongDate,
  formatTimeKey,
  timeKeyToMinutes,
} from "../../utils/dates.js";
import { formatDuration } from "../../utils/format.js";

// Step 3: choose a start time.
function StepTime({ service, date, selected, onSelect }) {
  // null means "still loading"
  const [slots, setSlots] = useState(null);

  // Whenever the date or treatment changes, look up the available times.
  // Right now this is pretend (a short delay, then a calculation). In Phase 7
  // the same shape of code will ask the backend instead.
  useEffect(() => {
    setSlots(null);
    const timer = setTimeout(() => {
      setSlots(getSlotsForDate(date, service.duration));
    }, 500);

    // If the visitor changes their mind first, cancel the old lookup
    return () => clearTimeout(timer);
  }, [date, service.duration]);

  const groups = [
    { title: "Morning", test: (m) => m < 12 * 60 },
    { title: "Afternoon", test: (m) => m >= 12 * 60 && m < 17 * 60 },
    { title: "Evening", test: (m) => m >= 17 * 60 },
  ];

  return (
    <div>
      <h2 className="font-display text-3xl font-semibold">Choose a time</h2>
      <p className="mt-2">
        {service.name} on <strong>{formatLongDate(date)}</strong> takes{" "}
        {formatDuration(service.duration)}.
      </p>

      <div className="mt-6" aria-live="polite">
        {slots === null && (
          <p className="flex items-center gap-3 py-8">
            <LuLoader className="animate-spin text-sage-dark" size={22} />
            Checking available times...
          </p>
        )}

        {slots && slots.length === 0 && (
          <div className="rounded-2xl border border-gold/30 bg-beige/50 p-6 text-center">
            <LuCalendarX className="mx-auto text-sage-dark" size={32} />
            <p className="mt-3 font-semibold">No times left on this day</p>
            <p className="mt-1 text-sm">
              Please go back and choose another date.
            </p>
          </div>
        )}

        {slots && slots.length > 0 && (
          <div className="space-y-6">
            {groups.map((group) => {
              const inGroup = slots.filter((s) =>
                group.test(timeKeyToMinutes(s.time))
              );
              if (inGroup.length === 0) return null;

              return (
                <div key={group.title}>
                  <h3 className="text-sm font-semibold uppercase tracking-widest text-sage-dark">
                    {group.title}
                  </h3>
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
                    {inGroup.map((s) => {
                      const isSelected = s.time === selected;
                      return (
                        <button
                          key={s.time}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => onSelect(s.time)}
                          className={`rounded-xl border px-2 py-3 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:text-base ${
                            isSelected
                              ? "border-sage-dark bg-sage-dark text-warm-white shadow"
                              : "border-gold/40 bg-beige/50 hover:border-sage-dark"
                          }`}
                        >
                          {formatTimeKey(s.time)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <p className="mt-6 text-sm">
        These times are samples for now. Real availability arrives when we
        connect the backend.
      </p>
    </div>
  );
}

export default StepTime;
