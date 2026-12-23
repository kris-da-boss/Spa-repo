import { useEffect, useState } from "react";
import {
  LuLoader,
  LuTriangleAlert,
  LuCalendarOff,
  LuTrash2,
  LuBan,
} from "react-icons/lu";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { useAdminPageMeta } from "../../hooks/useAdminPageMeta.js";
import AdminMonthCalendar from "../../components/admin/AdminMonthCalendar.jsx";
import DayTimeline from "../../components/admin/DayTimeline.jsx";
import Button from "../../components/Button.jsx";
import { toDateKey, formatLongDate, formatTimeKey } from "../../utils/dates.js";

const inputClass =
  "w-full rounded-xl border border-gold/50 bg-cream px-3 py-2 text-brown focus:outline-none focus-visible:ring-2 focus-visible:ring-gold";

const closedText = {
  "closed-date": "The spa is closed on this date.",
  "closed-day": "The spa is closed on this day of the week.",
};

function AdminCalendar() {
  useAdminPageMeta("Calendar");
  const { api } = useAdminAuth();

  const todayKey = toDateKey(new Date()); // from this phone's clock, only to start somewhere sensible
  const [selected, setSelected] = useState(todayKey);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [overview, setOverview] = useState(null);
  const [day, setDay] = useState({ status: "loading", schedule: null });
  const [attempt, setAttempt] = useState(0); // bump to reload both

  // The "block time" form
  const [start, setStart] = useState("13:00");
  const [end, setEnd] = useState("14:00");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null); // { text, conflicts }

  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;

  // The month overview (numbers on each day)
  useEffect(() => {
    let cancelled = false;
    api
      .get(`/api/admin/schedule/month?month=${monthKey}`)
      .then((res) => {
        if (!cancelled) setOverview(res);
      })
      .catch(() => {
        if (!cancelled) setOverview(null);
      });
    return () => {
      cancelled = true;
    };
  }, [api, monthKey, attempt]);

  // The chosen day
  useEffect(() => {
    let cancelled = false;
    setDay((d) => ({ ...d, status: "loading" }));
    setFormError(null);

    api
      .get(`/api/admin/schedule?date=${selected}`)
      .then((schedule) => {
        if (!cancelled) setDay({ status: "ready", schedule });
      })
      .catch(() => {
        if (!cancelled) setDay({ status: "error", schedule: null });
      });

    return () => {
      cancelled = true;
    };
  }, [api, selected, attempt]);

  const chooseDay = (key) => {
    setSelected(key);
    // Picking a day in another month is not possible from the grid, but keep in sync anyway
    const [y, m] = key.split("-").map(Number);
    if (y !== month.getFullYear() || m - 1 !== month.getMonth()) setMonth(new Date(y, m - 1, 1));
  };

  const addBlock = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      await api.post("/api/admin/blocks", { date: selected, start, end, reason });
      setReason("");
      setAttempt((n) => n + 1); // reload the day and the month
    } catch (err) {
      setFormError({
        text:
          err.status === 400
            ? Object.values(err.errors || {})[0] || err.message
            : err.status === 409
            ? err.message
            : "Something went wrong. Please try again.",
        conflicts: err.status === 409 ? err.conflicts : null,
      });
    } finally {
      setSaving(false);
    }
  };

  const removeBlock = async (id) => {
    try {
      await api.delete(`/api/admin/blocks/${id}`);
      setAttempt((n) => n + 1);
    } catch {
      setFormError({ text: "Couldn't remove that block. Please try again.", conflicts: null });
    }
  };

  const { status, schedule } = day;
  const isPast = schedule && schedule.date < schedule.today;

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-4xl font-semibold">Calendar</h1>

      <div className="mt-6 rounded-2xl border border-gold/30 bg-warm-white p-4 md:p-6">
        <AdminMonthCalendar
          month={month}
          onMonthChange={setMonth}
          selected={selected}
          onSelect={chooseDay}
          overview={overview}
        />
      </div>

      <section className="mt-8" aria-live="polite">
        <h2 className="font-display text-3xl font-semibold">{formatLongDate(selected)}</h2>

        {status === "loading" && !schedule && (
          <p className="mt-4 flex items-center gap-3">
            <LuLoader className="animate-spin text-sage-dark" size={22} />
            Loading the day...
          </p>
        )}

        {status === "error" && (
          <div role="alert" className="mt-4 rounded-2xl border border-gold/40 bg-warm-white p-6 text-center">
            <LuTriangleAlert className="mx-auto text-brown" size={30} />
            <p className="mt-3 font-semibold">We couldn't load this day</p>
            <Button onClick={() => setAttempt((n) => n + 1)} className="mt-4">
              Try again
            </Button>
          </div>
        )}

        {schedule && (
          <>
            {!schedule.hours.open ? (
              <p className="mt-3 flex items-center gap-2 rounded-xl bg-stone-200/70 p-3 font-medium">
                <LuCalendarOff size={18} className="text-sage-dark" />
                {closedText[schedule.hours.reason]}
              </p>
            ) : (
              <p className="mt-1 text-sm">
                Open {formatTimeKey(schedule.hours.opens)} to {formatTimeKey(schedule.hours.closes)}
              </p>
            )}

            {schedule.appointments.length === 0 && schedule.blocks.length === 0 && schedule.hours.open && (
              <p className="mt-3 rounded-xl border border-gold/30 bg-warm-white p-4">
                No bookings yet on this day.
              </p>
            )}

            <DayTimeline schedule={schedule} />

            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
              <span><span className="mr-1 inline-block h-3 w-3 rounded bg-amber-100 ring-1 ring-amber-500" />Pending</span>
              <span><span className="mr-1 inline-block h-3 w-3 rounded bg-green-100 ring-1 ring-green-600" />Confirmed</span>
              <span><span className="mr-1 inline-block h-3 w-3 rounded bg-stone-200 ring-1 ring-stone-400" />Completed</span>
              <span><span className="mr-1 inline-block h-3 w-3 rounded bg-stone-300 ring-1 ring-stone-500" />Blocked</span>
            </p>

            {/* ---- Block some time ---- */}
            {!isPast && (
              <div className="mt-8 rounded-2xl border border-gold/30 bg-warm-white p-5">
                <h3 className="flex items-center gap-2 font-display text-2xl font-semibold">
                  <LuBan size={20} className="text-sage-dark" />
                  Block some time
                </h3>
                <p className="mt-1 text-sm">
                  For a break, a meeting or anything else. Customers can't book this time.
                </p>

                <form onSubmit={addBlock} className="mt-4 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block text-sm font-semibold">
                      From
                      <input type="time" step="900" value={start} onChange={(e) => setStart(e.target.value)} className={`${inputClass} mt-1`} />
                    </label>
                    <label className="block text-sm font-semibold">
                      To
                      <input type="time" step="900" value={end} onChange={(e) => setEnd(e.target.value)} className={`${inputClass} mt-1`} />
                    </label>
                  </div>
                  <label className="block text-sm font-semibold">
                    Reason (optional)
                    <input
                      type="text"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      maxLength={80}
                      placeholder="Lunch break, supplier visit..."
                      className={`${inputClass} mt-1`}
                    />
                  </label>

                  {formError && (
                    <div role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">
                      <p className="flex items-start gap-2 font-medium">
                        <LuTriangleAlert className="mt-0.5 shrink-0" size={16} />
                        {formError.text}
                      </p>
                      {formError.conflicts && (
                        <ul className="mt-2 space-y-1 text-sm">
                          {formError.conflicts.map((c) => (
                            <li key={c.reference}>
                              {formatTimeKey(c.time)} to {formatTimeKey(c.endTime)} · {c.customerName} · {c.service}{" "}
                              <span className="font-mono">{c.reference}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  <Button type="submit" className="gap-2" disabled={saving}>
                    {saving && <LuLoader className="animate-spin" size={18} />}
                    Block this time
                  </Button>
                </form>

                {schedule.blocks.length > 0 && (
                  <ul className="mt-5 divide-y divide-gold/20 border-t border-gold/20">
                    {schedule.blocks.map((b) => (
                      <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                        <span>
                          <span className="font-semibold">
                            {formatTimeKey(b.start)} to {formatTimeKey(b.end)}
                          </span>
                          {b.reason && <span className="block text-sm">{b.reason}</span>}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeBlock(b.id)}
                          aria-label={`Remove block ${formatTimeKey(b.start)} to ${formatTimeKey(b.end)}`}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 text-sage-dark hover:bg-beige focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                        >
                          <LuTrash2 size={18} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default AdminCalendar;
