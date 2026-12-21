import { useEffect, useState } from "react";
import { LuLoader, LuCalendarX, LuTriangleAlert } from "react-icons/lu";
import Button from "../Button.jsx";
import { getAvailableSlots } from "../../services/bookingApi.js";
import {
  formatLongDate,
  formatTimeKey,
  timeKeyToMinutes,
} from "../../utils/dates.js";
import { formatDuration } from "../../utils/format.js";

// Step 3: choose a start time.
//   notice: an optional message (for example "that time was just taken")
function StepTime({ service, date, selected, onSelect, notice }) {
  const [state, setState] = useState({ status: "loading", slots: [] });
  const [attempt, setAttempt] = useState(0); // bump to try again

  // Whenever the date or treatment changes, ask the SERVER which times are free.
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    setState({ status: "loading", slots: [] });

    getAvailableSlots({ date, serviceSlug: service.slug, signal: controller.signal })
      .then((result) => {
        if (!cancelled) setState({ status: "ready", slots: result.slots });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", slots: [] });
      });

    // If the visitor changes their mind first, cancel the old request
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [date, service.slug, attempt]);

  // If the chosen time is no longer in the list (someone took it), forget it
  useEffect(() => {
    if (state.status === "ready" && selected && !state.slots.includes(selected)) {
      onSelect(null);
    }
  }, [state, selected, onSelect]);

  const groups = [
    { title: "Morning", test: (m) => m < 12 * 60 },
    { title: "Afternoon", test: (m) => m >= 12 * 60 && m < 17 * 60 },
    { title: "Evening", test: (m) => m >= 17 * 60 },
  ];

  const { status, slots } = state;

  return (
    <div>
      <h2 className="font-display text-3xl font-semibold">Choose a time</h2>
      <p className="mt-2">
        {service.name} on <strong>{formatLongDate(date)}</strong> takes{" "}
        {formatDuration(service.duration)}.
      </p>

      {notice && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-2xl border border-gold bg-beige p-4"
        >
          <LuTriangleAlert className="mt-0.5 shrink-0 text-brown" size={20} />
          <p>{notice}</p>
        </div>
      )}

      <div className="mt-6" aria-live="polite">
        {status === "loading" && (
          <p className="flex items-center gap-3 py-8">
            <LuLoader className="animate-spin text-sage-dark" size={22} />
            Checking available times...
          </p>
        )}

        {status === "error" && (
          <div role="alert" className="rounded-2xl border border-gold/40 bg-beige/50 p-6 text-center">
            <LuTriangleAlert className="mx-auto text-brown" size={30} />
            <p className="mt-3 font-semibold">We couldn't check available times</p>
            <p className="mt-1 text-sm">Please check your connection and try again.</p>
            <Button onClick={() => setAttempt((n) => n + 1)} className="mt-4">
              Try again
            </Button>
          </div>
        )}

        {status === "ready" && slots.length === 0 && (
          <div className="rounded-2xl border border-gold/30 bg-beige/50 p-6 text-center">
            <LuCalendarX className="mx-auto text-sage-dark" size={32} />
            <p className="mt-3 font-semibold">No times left on this day</p>
            <p className="mt-1 text-sm">Please go back and choose another date.</p>
          </div>
        )}

        {status === "ready" && slots.length > 0 && (
          <div className="space-y-6">
            {groups.map((group) => {
              const inGroup = slots.filter((time) =>
                group.test(timeKeyToMinutes(time))
              );
              if (inGroup.length === 0) return null;

              return (
                <div key={group.title}>
                  <h3 className="text-sm font-semibold uppercase tracking-widest text-sage-dark">
                    {group.title}
                  </h3>
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3">
                    {inGroup.map((time) => {
                      const isSelected = time === selected;
                      return (
                        <button
                          key={time}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => onSelect(time)}
                          className={`rounded-xl border px-2 py-3 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:text-base ${
                            isSelected
                              ? "border-sage-dark bg-sage-dark text-warm-white shadow"
                              : "border-gold/40 bg-beige/50 hover:border-sage-dark"
                          }`}
                        >
                          {formatTimeKey(time)}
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
    </div>
  );
}

export default StepTime;
