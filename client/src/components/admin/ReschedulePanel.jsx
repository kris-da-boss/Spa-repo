import { useEffect, useMemo, useState } from "react";
import { LuLoader, LuTriangleAlert, LuCalendarClock } from "react-icons/lu";
import Button from "../Button.jsx";
import DatePicker from "../booking/DatePicker.jsx";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { useBookingSettings } from "../../hooks/useBookingSettings.js";
import { formatLongDate, formatTimeKey, formatShortDate } from "../../utils/dates.js";

// Move an appointment: pick a new date, then one of the times the SERVER says are free.
function ReschedulePanel({ appointment, onMoved, onClose }) {
  const { api } = useAdminAuth();
  const settingsState = useBookingSettings(); // closed days, holidays, today

  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [slots, setSlots] = useState({ status: "idle", list: [] });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // The owner may book further ahead than customers can
  const calendarSettings = useMemo(
    () => (settingsState.settings ? { ...settingsState.settings, bookingWindowDays: 365 } : null),
    [settingsState.settings]
  );

  // When a date is chosen, ask the server which times are free for THIS booking
  useEffect(() => {
    if (!date) return;
    let cancelled = false;

    setSlots({ status: "loading", list: [] });
    setTime(null);
    setError(null);

    api
      .get(`/api/admin/appointments/${appointment.id}/availability?date=${date}`)
      .then((res) => {
        if (!cancelled) setSlots({ status: "ready", list: res.slots });
      })
      .catch(() => {
        if (!cancelled) setSlots({ status: "error", list: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [api, appointment.id, date]);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const updated = await api.patch(`/api/admin/appointments/${appointment.id}/reschedule`, { date, time });
      onMoved(updated);
    } catch (err) {
      setError(
        err.status === 409 || err.status === 400 ? err.message : "Something went wrong. Please try again."
      );
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gold/40 bg-beige/40 p-4">
      <p className="flex items-center gap-2 font-semibold">
        <LuCalendarClock className="text-sage-dark" size={18} />
        Move this appointment
      </p>
      <p className="mt-1">
        Now: {formatShortDate(appointment.date)}, {formatTimeKey(appointment.time)}
      </p>

      {/* 1. Date */}
      <div className="mt-4">
        {settingsState.status === "loading" && (
          <p className="flex items-center gap-2">
            <LuLoader className="animate-spin text-sage-dark" size={18} />
            Loading the calendar...
          </p>
        )}
        {settingsState.status === "error" && (
          <p role="alert" className="text-red-800">
            Couldn't load the calendar.{" "}
            <button type="button" onClick={settingsState.reload} className="font-semibold underline">
              Try again
            </button>
          </p>
        )}
        {calendarSettings && (
          <div className="rounded-xl bg-warm-white p-3">
            <DatePicker selected={date} onSelect={setDate} settings={calendarSettings} />
          </div>
        )}
      </div>

      {/* 2. Time */}
      {date && (
        <div className="mt-4" aria-live="polite">
          <p className="font-semibold">Times on {formatLongDate(date)}</p>

          {slots.status === "loading" && (
            <p className="mt-2 flex items-center gap-2">
              <LuLoader className="animate-spin text-sage-dark" size={18} />
              Checking times...
            </p>
          )}
          {slots.status === "error" && (
            <p role="alert" className="mt-2 text-red-800">Couldn't check the times. Please pick the date again.</p>
          )}
          {slots.status === "ready" && slots.list.length === 0 && (
            <p className="mt-2">No times available on this day. Please pick another date.</p>
          )}
          {slots.status === "ready" && slots.list.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.list.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={t === time}
                  onClick={() => setTime(t)}
                  className={`rounded-xl border px-2 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    t === time
                      ? "border-sage-dark bg-sage-dark text-warm-white"
                      : "border-gold/40 bg-warm-white hover:border-sage-dark"
                  }`}
                >
                  {formatTimeKey(t)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 font-medium text-red-800">
          <LuTriangleAlert className="mt-0.5 shrink-0" size={16} />
          {error}
        </p>
      )}

      {/* 3. Confirm */}
      {date && time && (
        <p className="mt-4 rounded-xl bg-warm-white p-3">
          Move to <strong>{formatLongDate(date)}</strong> at <strong>{formatTimeKey(time)}</strong>?
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button className="gap-2 !px-5 !py-2" disabled={!date || !time || saving} onClick={save}>
          {saving && <LuLoader className="animate-spin" size={16} />}
          Move appointment
        </Button>
        <Button variant="outline" className="!px-5 !py-2" disabled={saving} onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
}

export default ReschedulePanel;
