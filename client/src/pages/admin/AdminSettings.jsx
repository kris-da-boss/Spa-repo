import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuLoader,
  LuTriangleAlert,
  LuCircleCheck,
  LuPlus,
  LuX,
  LuCalendarOff,
} from "react-icons/lu";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { useAdminPageMeta } from "../../hooks/useAdminPageMeta.js";
import Button from "../../components/Button.jsx";
import EmailPanel from "../../components/admin/EmailPanel.jsx";
import { formatLongDate, formatShortDate, toDateKey } from "../../utils/dates.js";

// Monday first, like the public site
const dayOrder = [1, 2, 3, 4, 5, 6, 0];
const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const inputClass =
  "rounded-xl border border-gold/50 bg-cream px-3 py-2 text-brown focus:outline-none focus-visible:ring-2 focus-visible:ring-gold";

const noticeOptions = [
  [0, "No minimum"],
  [30, "30 minutes"],
  [60, "1 hour"],
  [120, "2 hours"],
  [180, "3 hours"],
  [360, "6 hours"],
  [720, "12 hours"],
  [1440, "24 hours"],
  [2880, "2 days"],
];

function Section({ title, hint, children }) {
  return (
    <section className="rounded-2xl border border-gold/30 bg-warm-white p-5 md:p-6">
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      {hint && <p className="mt-1 text-sm">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function AdminSettings() {
  useAdminPageMeta("Hours and rules");
  const { api } = useAdminAuth();

  const [load, setLoad] = useState("loading"); // loading, ready, error
  const [form, setForm] = useState(null);
  const [conflicts, setConflicts] = useState([]);
  const [newDate, setNewDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type: "ok" | "error", text }
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoad("loading");

    api
      .get("/api/admin/settings")
      .then((res) => {
        if (cancelled) return;
        setForm(res.settings);
        setConflicts(res.conflicts);
        setLoad("ready");
      })
      .catch(() => {
        if (!cancelled) setLoad("error");
      });

    return () => {
      cancelled = true;
    };
  }, [api, attempt]);

  if (load === "loading") {
    return (
      <p className="flex items-center gap-3">
        <LuLoader className="animate-spin text-sage-dark" size={22} />
        Loading your settings...
      </p>
    );
  }
  if (load === "error") {
    return (
      <div role="alert" className="rounded-2xl border border-gold/40 bg-warm-white p-6 text-center">
        <LuTriangleAlert className="mx-auto text-brown" size={30} />
        <p className="mt-3 font-semibold">We couldn't load the settings</p>
        <Button onClick={() => setAttempt((n) => n + 1)} className="mt-4">
          Try again
        </Button>
      </div>
    );
  }

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setDay = (day, changes) =>
    setForm((f) => ({
      ...f,
      weeklyHours: f.weeklyHours.map((h) => (h.day === day ? { ...h, ...changes } : h)),
    }));

  // today as a date key, from this phone's clock (only used to split past/upcoming)
  const today = toDateKey(new Date());
  const upcomingBlocked = form.blockedDates.filter((d) => d >= today);
  const pastBlocked = form.blockedDates.filter((d) => d < today);

  const addBlockedDate = () => {
    if (!newDate || form.blockedDates.includes(newDate)) return;
    set("blockedDates", [...form.blockedDates, newDate].sort());
    setNewDate("");
  };

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await api.patch("/api/admin/settings", form);
      setForm(res.settings);
      setConflicts(res.conflicts);
      setMessage({ type: "ok", text: "Your settings were saved." });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.status === 400 ? Object.values(err.errors || {})[0] || err.message : "Something went wrong. Please try again.",
      });
    } finally {
      setSaving(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-4xl font-semibold">Hours and rules</h1>
      <p className="mt-2">
        These decide which dates and times customers can book. Changes apply to the booking page
        straight after you save.
      </p>

      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={`mt-5 flex items-start gap-2 rounded-xl p-3 font-medium ${
            message.type === "error" ? "bg-red-50 text-red-800" : "bg-green-50 text-green-900"
          }`}
        >
          {message.type === "error" ? (
            <LuTriangleAlert className="mt-0.5 shrink-0" size={18} />
          ) : (
            <LuCircleCheck className="mt-0.5 shrink-0" size={18} />
          )}
          {message.text}
        </p>
      )}

      {conflicts.length > 0 && (
        <div role="alert" className="mt-5 rounded-2xl border border-amber-400 bg-amber-50 p-4 text-amber-950">
          <p className="flex items-center gap-2 font-semibold">
            <LuTriangleAlert size={18} />
            {conflicts.length} upcoming {conflicts.length === 1 ? "booking doesn't" : "bookings don't"} fit these settings
          </p>
          <p className="mt-1 text-sm">
            Customers keep their bookings until you move or cancel them. Open each one in{" "}
            <Link to="/admin/appointments" className="font-semibold underline">Appointments</Link>{" "}
            (search for the reference).
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {conflicts.map((c) => (
              <li key={c.id} className="rounded-xl bg-white/70 p-3">
                <span className="font-semibold">{c.customerName}</span> · {c.service} ·{" "}
                {formatShortDate(c.date)} · <span className="font-mono">{c.reference}</span>
                <br />
                {c.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 space-y-6">
        {/* ---- Weekly hours ---- */}
        <Section title="Opening hours" hint="Switch a day off to close the spa for the whole day, every week.">
          <ul className="divide-y divide-gold/20">
            {dayOrder.map((day) => {
              const h = form.weeklyHours.find((x) => x.day === day);
              return (
                <li key={day} className="flex flex-wrap items-center gap-3 py-3">
                  <label className="flex w-36 cursor-pointer items-center gap-3 font-semibold">
                    <input
                      type="checkbox"
                      checked={h.open}
                      onChange={(e) => setDay(day, { open: e.target.checked })}
                      className="h-5 w-5 accent-[#5f7254]"
                    />
                    {dayNames[day]}
                  </label>

                  {h.open ? (
                    <span className="flex flex-wrap items-center gap-2">
                      <input
                        type="time"
                        step="900"
                        value={h.opens}
                        onChange={(e) => setDay(day, { opens: e.target.value })}
                        aria-label={`${dayNames[day]} opening time`}
                        className={inputClass}
                      />
                      <span>to</span>
                      <input
                        type="time"
                        step="900"
                        value={h.closes}
                        onChange={(e) => setDay(day, { closes: e.target.value })}
                        aria-label={`${dayNames[day]} closing time`}
                        className={inputClass}
                      />
                    </span>
                  ) : (
                    <span className="text-sm">Closed</span>
                  )}
                </li>
              );
            })}
          </ul>
        </Section>

        {/* ---- Rules ---- */}
        <Section title="Booking rules">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block font-semibold">
              Start times every
              <select
                value={form.slotIntervalMinutes}
                onChange={(e) => set("slotIntervalMinutes", Number(e.target.value))}
                className={`${inputClass} mt-2 block w-full font-normal`}
              >
                {[15, 30, 45, 60].map((m) => (
                  <option key={m} value={m}>{m} minutes</option>
                ))}
              </select>
            </label>

            <label className="block font-semibold">
              Break between appointments
              <select
                value={form.bufferMinutes}
                onChange={(e) => set("bufferMinutes", Number(e.target.value))}
                className={`${inputClass} mt-2 block w-full font-normal`}
              >
                {[0, 5, 10, 15, 20, 30, 45, 60].map((m) => (
                  <option key={m} value={m}>{m === 0 ? "No break" : `${m} minutes`}</option>
                ))}
              </select>
            </label>

            <label className="block font-semibold">
              Minimum notice to book
              <select
                value={form.minNoticeMinutes}
                onChange={(e) => set("minNoticeMinutes", Number(e.target.value))}
                className={`${inputClass} mt-2 block w-full font-normal`}
              >
                {noticeOptions.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>

            <label className="block font-semibold">
              Customers can book up to
              <select
                value={form.bookingWindowDays}
                onChange={(e) => set("bookingWindowDays", Number(e.target.value))}
                className={`${inputClass} mt-2 block w-full font-normal`}
              >
                {[7, 14, 30, 60, 90, 180, 365].map((d) => (
                  <option key={d} value={d}>{d} days ahead</option>
                ))}
              </select>
            </label>

            <label className="block font-semibold sm:col-span-2">
              Customers can cancel online until
              <select
                value={form.cancellationNoticeHours}
                onChange={(e) => set("cancellationNoticeHours", Number(e.target.value))}
                className={`${inputClass} mt-2 block w-full font-normal`}
              >
                {[0, 2, 6, 12, 24, 48, 72].map((h) => (
                  <option key={h} value={h}>
                    {h === 0 ? "Right up to the appointment" : `${h} hours before`}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </Section>

        {/* ---- Blocked dates ---- */}
        <Section
          title="Closed dates"
          hint="Holidays or days off. No one can book these dates, whatever the weekly hours say."
        >
          <div className="flex flex-wrap items-end gap-3">
            <label className="block text-sm font-semibold">
              Add a date
              <input
                type="date"
                value={newDate}
                min={today}
                onChange={(e) => setNewDate(e.target.value)}
                className={`${inputClass} mt-1 block`}
              />
            </label>
            <Button variant="outline" className="gap-2 !px-5 !py-2" disabled={!newDate} onClick={addBlockedDate}>
              <LuPlus size={16} />
              Add
            </Button>
          </div>

          {upcomingBlocked.length === 0 ? (
            <p className="mt-4 flex items-center gap-2 text-sm">
              <LuCalendarOff size={16} className="text-sage-dark" />
              No closed dates coming up.
            </p>
          ) : (
            <ul className="mt-4 flex flex-wrap gap-2">
              {upcomingBlocked.map((d) => (
                <li
                  key={d}
                  className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-beige/60 py-1 pl-4 pr-1 text-sm font-medium"
                >
                  {formatLongDate(d)}
                  <button
                    type="button"
                    aria-label={`Remove ${formatLongDate(d)}`}
                    onClick={() => set("blockedDates", form.blockedDates.filter((x) => x !== d))}
                    className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-warm-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <LuX size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {pastBlocked.length > 0 && (
            <p className="mt-4 text-sm">
              {pastBlocked.length} past {pastBlocked.length === 1 ? "date is" : "dates are"} still on the list.{" "}
              <button
                type="button"
                onClick={() => set("blockedDates", form.blockedDates.filter((d) => d >= today))}
                className="font-semibold text-sage-dark underline"
              >
                Clear past dates
              </button>
            </p>
          )}
        </Section>

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={save} disabled={saving} className="gap-2">
            {saving && <LuLoader className="animate-spin" size={18} />}
            Save settings
          </Button>
          <p className="text-sm">Nothing changes for customers until you tap Save.</p>
        </div>

        <EmailPanel />
      </div>
    </div>
  );
}

export default AdminSettings;
