import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  LuSearch,
  LuLoader,
  LuTriangleAlert,
  LuChevronDown,
  LuPhone,
  LuMail,
  LuStickyNote,
  LuCircleCheck,
  LuCircleX,
  LuBadgeCheck,
  LuCalendarClock,
} from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa6";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { useAdminPageMeta } from "../../hooks/useAdminPageMeta.js";
import { useDebounced } from "../../hooks/useDebounced.js";
import StatusBadge from "../../components/admin/StatusBadge.jsx";
import ReschedulePanel from "../../components/admin/ReschedulePanel.jsx";
import Button from "../../components/Button.jsx";
import { formatShortDate, formatTimeKey } from "../../utils/dates.js";
import { formatPrice, formatDuration } from "../../utils/format.js";
import { toWhatsAppNumber } from "../../utils/phone.js";

const statusOptions = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const rangeOptions = [
  { value: "upcoming", label: "Upcoming" },
  { value: "today", label: "Today" },
  { value: "past", label: "Past" },
  { value: "all", label: "All dates" },
  { value: "custom", label: "Pick dates" },
];

const chip = (active) =>
  `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
    active
      ? "border-sage-dark bg-sage-dark text-warm-white"
      : "border-gold/40 bg-warm-white hover:border-sage-dark"
  }`;

const inputClass =
  "w-full rounded-xl border border-gold/50 bg-warm-white px-4 py-3 text-brown focus:outline-none focus-visible:ring-2 focus-visible:ring-gold";

const when = (iso) =>
  new Date(iso).toLocaleString("en-GB", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

// One appointment. Tap it to open the customer's details.
function AppointmentRow({ a, today, onUpdated }) {
  const { api } = useAdminAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false); // an action is being sent
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [rescheduling, setRescheduling] = useState(false); // the move panel is open
  const [message, setMessage] = useState(null); // { type: "ok" | "error", text }

  // Send an action (confirmed / cancelled / completed) to the server
  const changeStatus = async (status, doneText) => {
    setBusy(true);
    setMessage(null);
    try {
      const updated = await api.patch(`/api/admin/appointments/${a.id}/status`, { status });
      onUpdated(updated); // update this card in the list
      setConfirmingCancel(false);
      setMessage({ type: "ok", text: doneText });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.status === 409 || err.status === 400 ? err.message : "Something went wrong. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="rounded-2xl border border-gold/30 bg-warm-white">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full flex-col gap-3 p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:flex-row sm:items-center"
      >
        <div className="sm:w-36 sm:shrink-0">
          <p className="font-semibold">{formatShortDate(a.date)}</p>
          <p className="text-sm">
            {formatTimeKey(a.time)} to {formatTimeKey(a.endTime)}
          </p>
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-semibold">{a.service.name}</p>
          <p className="break-words text-sm">{a.customer.name}</p>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <StatusBadge status={a.status} />
          <LuChevronDown
            size={20}
            className={`shrink-0 text-sage-dark transition ${open ? "rotate-180" : ""}`}
          />
        </div>
      </button>

      {open && (
        <div className="space-y-3 border-t border-gold/20 p-4 text-sm">
          <p>
            <span className="font-semibold">Reference:</span>{" "}
            <span className="font-mono">{a.reference}</span>
          </p>
          <p>
            <span className="font-semibold">Treatment:</span> {a.service.name} (
            {formatDuration(a.service.duration)}, {formatPrice(a.service.price)})
          </p>

          <div className="flex flex-wrap gap-2">
            <a
              href={`tel:${a.customer.phone}`}
              className="inline-flex items-center gap-2 rounded-full border border-sage-dark px-4 py-2 font-medium text-sage-dark hover:bg-sage-dark hover:text-warm-white"
            >
              <LuPhone size={16} />
              {a.customer.phone}
            </a>
            <a
              href={`https://wa.me/${toWhatsAppNumber(a.customer.phone)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-sage-dark px-4 py-2 font-medium text-sage-dark hover:bg-sage-dark hover:text-warm-white"
            >
              <FaWhatsapp size={16} />
              WhatsApp
            </a>
            <a
              href={`mailto:${a.customer.email}`}
              className="inline-flex min-w-0 items-center gap-2 rounded-full border border-sage-dark px-4 py-2 font-medium text-sage-dark hover:bg-sage-dark hover:text-warm-white"
            >
              <LuMail size={16} className="shrink-0" />
              <span className="truncate">{a.customer.email}</span>
            </a>
          </div>

          {a.customer.notes && (
            <p className="flex items-start gap-2 rounded-xl bg-beige/60 p-3">
              <LuStickyNote className="mt-0.5 shrink-0 text-sage-dark" size={16} />
              <span className="break-words">{a.customer.notes}</span>
            </p>
          )}

          {/* ---- Actions ---- */}
          {message && (
            <p
              role={message.type === "error" ? "alert" : "status"}
              className={`flex items-start gap-2 rounded-xl p-3 font-medium ${
                message.type === "error" ? "bg-red-50 text-red-800" : "bg-green-50 text-green-900"
              }`}
            >
              {message.type === "error" ? (
                <LuTriangleAlert className="mt-0.5 shrink-0" size={16} />
              ) : (
                <LuCircleCheck className="mt-0.5 shrink-0" size={16} />
              )}
              {message.text}
            </p>
          )}

          {!confirmingCancel && !rescheduling && (a.status === "pending" || a.status === "confirmed") && (
            <div className="flex flex-wrap gap-2">
              {a.status === "pending" && (
                <Button
                  className="gap-2 !px-5 !py-2"
                  disabled={busy}
                  onClick={() => changeStatus("confirmed", "Booking confirmed.")}
                >
                  <LuCircleCheck size={16} />
                  Confirm
                </Button>
              )}
              {a.status === "confirmed" && a.date <= today && (
                <Button
                  className="gap-2 !px-5 !py-2"
                  disabled={busy}
                  onClick={() => changeStatus("completed", "Marked as completed.")}
                >
                  <LuBadgeCheck size={16} />
                  Mark completed
                </Button>
              )}
              <Button
                variant="outline"
                className="gap-2 !px-5 !py-2"
                disabled={busy}
                onClick={() => setRescheduling(true)}
              >
                <LuCalendarClock size={16} />
                Reschedule
              </Button>
              <Button
                variant="outline"
                className="gap-2 !px-5 !py-2"
                disabled={busy}
                onClick={() => setConfirmingCancel(true)}
              >
                <LuCircleX size={16} />
                Cancel booking
              </Button>
            </div>
          )}

          {rescheduling && (
            <ReschedulePanel
              appointment={a}
              onClose={() => setRescheduling(false)}
              onMoved={(updated) => {
                onUpdated(updated);
                setRescheduling(false);
                setMessage({ type: "ok", text: "Appointment rescheduled." });
              }}
            />
          )}

          {confirmingCancel && (
            <div className="rounded-2xl border border-gold/40 bg-beige/60 p-4">
              <p className="font-semibold">Cancel this booking?</p>
              <p className="mt-1">This frees the time for other customers and cannot be undone.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  className="gap-2 !px-5 !py-2"
                  disabled={busy}
                  onClick={() => changeStatus("cancelled", "Booking cancelled.")}
                >
                  {busy ? <LuLoader className="animate-spin" size={16} /> : null}
                  Yes, cancel it
                </Button>
                <Button
                  variant="outline"
                  className="!px-5 !py-2"
                  disabled={busy}
                  onClick={() => setConfirmingCancel(false)}
                >
                  Keep it
                </Button>
              </div>
            </div>
          )}

          <p className="text-xs">
            Booked {when(a.createdAt)}
            {a.cancelledAt &&
              ` · Cancelled ${when(a.cancelledAt)} by ${a.cancelledBy || "unknown"}`}
            {a.rescheduledAt && ` · Rescheduled ${when(a.rescheduledAt)}`}
          </p>

          {(a.status === "pending" || a.status === "confirmed") && (
            <p className="text-xs">
              Reminders:{" "}
              {a.reminders?.h24 ? `day-before sent ${when(a.reminders.h24)}` : "day-before not sent yet"}
              {" · "}
              {a.reminders?.h3 ? `short reminder sent ${when(a.reminders.h3)}` : "short reminder not sent yet"}
            </p>
          )}
        </div>
      )}
    </li>
  );
}

function AdminAppointments() {
  useAdminPageMeta("Appointments");
  const { api } = useAdminAuth();

  // The calendar links here with ?q=REFERENCE to show one booking
  const [searchParams] = useSearchParams();
  const startingSearch = searchParams.get("q") || "";

  const [status, setStatus] = useState("");
  const [range, setRange] = useState(startingSearch ? "all" : "upcoming");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState(startingSearch);
  const debouncedSearch = useDebounced(search, 400);

  const [data, setData] = useState({ state: "loading", items: [], total: 0, page: 1, pages: 1, today: "" });
  const [errorMessage, setErrorMessage] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // The question we ask the server, built from the filters
  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (range === "custom") {
      if (from) params.set("from", from);
      if (to) params.set("to", to);
    } else {
      params.set("range", range);
    }
    if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
    return params.toString();
  }, [status, range, from, to, debouncedSearch]);

  // Whenever the filters change, start again from page 1
  useEffect(() => {
    let cancelled = false;
    setData((d) => ({ ...d, state: "loading" }));
    setErrorMessage("");

    api
      .get(`/api/admin/appointments?${query}&page=1`)
      .then((res) => {
        if (cancelled) return;
        setData({ state: "ready", items: res.items, total: res.total, page: res.page, pages: res.pages, today: res.today });
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMessage(err.status === 400 ? err.message : "");
        setData((d) => ({ ...d, state: "error" }));
      });

    return () => {
      cancelled = true;
    };
  }, [api, query, attempt]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const res = await api.get(`/api/admin/appointments?${query}&page=${data.page + 1}`);
      setData((d) => ({
        ...d,
        items: [...d.items, ...res.items],
        total: res.total,
        page: res.page,
        pages: res.pages,
      }));
    } catch {
      setErrorMessage("Couldn't load more. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  // Swap one card for its updated version (after confirm, cancel or complete)
  const replaceItem = (updated) =>
    setData((d) => ({
      ...d,
      items: d.items.map((item) => (item.id === updated.id ? updated : item)),
    }));

  const clearFilters = () => {
    setStatus("");
    setRange("upcoming");
    setFrom("");
    setTo("");
    setSearch("");
  };

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">Appointments</h1>

      {/* ---- Filters ---- */}
      <div className="mt-6 space-y-4 rounded-2xl border border-gold/30 bg-warm-white p-4">
        <div className="relative">
          <LuSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sage-dark" size={18} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email or reference"
            aria-label="Search appointments"
            maxLength={60}
            className={`${inputClass} pl-11`}
          />
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-sage-dark">When</p>
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {rangeOptions.map((o) => (
              <button key={o.value} type="button" onClick={() => setRange(o.value)} className={chip(range === o.value)}>
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {range === "custom" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium">
              From
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={`${inputClass} mt-1`} />
            </label>
            <label className="text-sm font-medium">
              To
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={`${inputClass} mt-1`} />
            </label>
          </div>
        )}

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-sage-dark">Status</p>
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {statusOptions.map((o) => (
              <button key={o.value} type="button" onClick={() => setStatus(o.value)} className={chip(status === o.value)}>
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <button type="button" onClick={clearFilters} className="text-sm font-medium text-sage-dark hover:underline">
          Clear filters
        </button>
      </div>

      {/* ---- Results ---- */}
      <div className="mt-6" aria-live="polite">
        {data.state === "loading" && data.items.length === 0 && (
          <p className="flex items-center gap-3 py-6">
            <LuLoader className="animate-spin text-sage-dark" size={22} />
            Loading appointments...
          </p>
        )}

        {data.state === "error" && (
          <div role="alert" className="rounded-2xl border border-gold/40 bg-warm-white p-6 text-center">
            <LuTriangleAlert className="mx-auto text-brown" size={30} />
            <p className="mt-3 font-semibold">
              {errorMessage || "We couldn't load the appointments"}
            </p>
            <Button onClick={() => setAttempt((n) => n + 1)} className="mt-4">
              Try again
            </Button>
          </div>
        )}

        {data.state === "ready" && (
          <>
            <p className="mb-3 text-sm">
              Showing {data.items.length} of {data.total}{" "}
              {data.total === 1 ? "appointment" : "appointments"}
            </p>

            {data.items.length === 0 ? (
              <p className="rounded-2xl border border-gold/30 bg-warm-white p-6 text-center">
                No appointments match these filters.
              </p>
            ) : (
              <ul className="space-y-3">
                {data.items.map((a) => (
                  <AppointmentRow key={a.id} a={a} today={data.today} onUpdated={replaceItem} />
                ))}
              </ul>
            )}

            {errorMessage && <p className="mt-4 text-center text-sm text-red-800">{errorMessage}</p>}

            {data.page < data.pages && (
              <div className="mt-6 text-center">
                <Button variant="outline" onClick={loadMore} disabled={loadingMore} className="gap-2">
                  {loadingMore ? (
                    <>
                      <LuLoader className="animate-spin" size={16} />
                      Loading...
                    </>
                  ) : (
                    "Load more"
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default AdminAppointments;
