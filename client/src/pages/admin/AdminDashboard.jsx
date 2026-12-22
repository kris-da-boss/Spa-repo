import { useEffect, useState } from "react";
import {
  LuCalendarDays,
  LuHourglass,
  LuCircleCheck,
  LuCalendarClock,
  LuCircleX,
  LuListChecks,
  LuRefreshCw,
  LuLoader,
  LuTriangleAlert,
  LuPhone,
} from "react-icons/lu";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { useAdminPageMeta } from "../../hooks/useAdminPageMeta.js";
import StatusBadge from "../../components/admin/StatusBadge.jsx";
import Button from "../../components/Button.jsx";
import { formatShortDate, formatTimeKey } from "../../utils/dates.js";

// One number in a box
function StatCard({ Icon, label, value, note, highlight }) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        highlight
          ? "border-amber-400 bg-amber-50"
          : "border-gold/30 bg-warm-white"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium">{label}</p>
        <Icon className="shrink-0 text-sage-dark" size={20} />
      </div>
      <p className="mt-2 font-display text-4xl font-semibold">{value}</p>
      {note && <p className="mt-1 text-xs">{note}</p>}
    </div>
  );
}

function AdminDashboard() {
  useAdminPageMeta("Dashboard");
  const { admin, api } = useAdminAuth();

  const [state, setState] = useState({ status: "loading", stats: null });
  const [attempt, setAttempt] = useState(0); // bump to refresh

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, status: "loading" }));

    api
      .get("/api/admin/stats")
      .then((stats) => {
        if (!cancelled) setState({ status: "ready", stats });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", stats: null });
      });

    return () => {
      cancelled = true;
    };
  }, [api, attempt]);

  const { status, stats } = state;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-semibold">
          Welcome back, {admin?.name || "Owner"}
        </h1>
        <Button
          variant="outline"
          className="gap-2 !px-5 !py-2"
          onClick={() => setAttempt((n) => n + 1)}
          disabled={status === "loading"}
        >
          <LuRefreshCw
            size={16}
            className={status === "loading" ? "animate-spin" : ""}
          />
          Refresh
        </Button>
      </div>

      {status === "loading" && !stats && (
        <p className="mt-10 flex items-center gap-3">
          <LuLoader className="animate-spin text-sage-dark" size={22} />
          Loading your overview...
        </p>
      )}

      {status === "error" && (
        <div role="alert" className="mt-8 rounded-2xl border border-gold/40 bg-warm-white p-6 text-center">
          <LuTriangleAlert className="mx-auto text-brown" size={30} />
          <p className="mt-3 font-semibold">We couldn't load your overview</p>
          <p className="mt-1 text-sm">Please check your connection and try again.</p>
          <Button onClick={() => setAttempt((n) => n + 1)} className="mt-4">
            Try again
          </Button>
        </div>
      )}

      {stats && (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
            <StatCard
              Icon={LuCalendarDays}
              label="Today"
              value={stats.today.count}
              note="Active bookings today"
            />
            <StatCard
              Icon={LuHourglass}
              label="Pending"
              value={stats.totals.pending}
              note={stats.totals.pending > 0 ? "Waiting for you to confirm" : "Nothing waiting"}
              highlight={stats.totals.pending > 0}
            />
            <StatCard
              Icon={LuCircleCheck}
              label="Confirmed"
              value={stats.totals.confirmed}
            />
            <StatCard
              Icon={LuCalendarClock}
              label="Upcoming"
              value={stats.upcoming}
              note="Pending or confirmed, still ahead"
            />
            <StatCard
              Icon={LuCircleX}
              label="Cancelled"
              value={stats.totals.cancelled}
            />
            <StatCard
              Icon={LuListChecks}
              label="Total bookings"
              value={stats.totals.total}
              note="Since the beginning"
            />
          </div>

          <section className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-3xl font-semibold">Next appointments</h2>
              <Button to="/admin/appointments" variant="outline" className="!px-5 !py-2">
                View all
              </Button>
            </div>

            {stats.next.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-gold/30 bg-warm-white p-6">
                No upcoming appointments yet. New bookings will appear here.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {stats.next.map((a) => (
                  <li
                    key={a.id}
                    className="flex flex-col gap-3 rounded-2xl border border-gold/30 bg-warm-white p-4 sm:flex-row sm:items-center"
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
                      <a
                        href={`tel:${a.customer.phone}`}
                        className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-sage-dark hover:underline"
                      >
                        <LuPhone size={14} />
                        {a.customer.phone}
                      </a>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <StatusBadge status={a.status} />
                      <span className="font-mono text-xs">{a.reference}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
