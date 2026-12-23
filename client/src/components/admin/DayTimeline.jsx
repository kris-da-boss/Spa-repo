import { Link } from "react-router-dom";
import { formatTimeKey, timeKeyToMinutes } from "../../utils/dates.js";

const PX_PER_HOUR = 72;

const statusStyle = {
  pending: "border-amber-500 bg-amber-100 text-amber-950",
  confirmed: "border-green-600 bg-green-100 text-green-950",
  completed: "border-stone-400 bg-stone-200 text-stone-800",
};

// One day laid out hour by hour. Bookings are coloured boxes; blocked time is
// grey; hours when the spa is closed are shaded.
function DayTimeline({ schedule }) {
  const { hours, appointments, blocks } = schedule;

  const items = [
    ...appointments.map((a) => ({
      kind: "appointment",
      id: a.id,
      start: timeKeyToMinutes(a.time),
      end: timeKeyToMinutes(a.endTime),
      data: a,
    })),
    ...blocks.map((b) => ({
      kind: "block",
      id: b.id,
      start: b.startMinutes,
      end: b.endMinutes,
      data: b,
    })),
  ];

  const opens = hours.open ? timeKeyToMinutes(hours.opens) : null;
  const closes = hours.open ? timeKeyToMinutes(hours.closes) : null;

  // The visible range: opening hours, stretched to include anything outside them
  const edges = [
    ...(hours.open ? [opens, closes] : []),
    ...items.flatMap((i) => [i.start, i.end]),
  ];

  if (edges.length === 0) return null;

  const rangeStart = Math.floor(Math.min(...edges) / 60) * 60;
  const rangeEnd = Math.ceil(Math.max(...edges) / 60) * 60;
  const px = (minutes) => ((minutes - rangeStart) / 60) * PX_PER_HOUR;
  const height = px(rangeEnd);

  const hourMarks = [];
  for (let m = rangeStart; m <= rangeEnd; m += 60) hourMarks.push(m);

  return (
    <div className="relative mt-4 overflow-hidden rounded-2xl border border-gold/30 bg-warm-white" style={{ height }}>
      {/* Hours when the spa is closed */}
      {hours.open && opens > rangeStart && (
        <div className="absolute inset-x-0 top-0 bg-stone-200/70" style={{ height: px(opens) }} />
      )}
      {hours.open && closes < rangeEnd && (
        <div className="absolute inset-x-0 bg-stone-200/70" style={{ top: px(closes), height: height - px(closes) }} />
      )}

      {/* Hour lines and labels */}
      {hourMarks.map((m) => (
        <div key={m} className="absolute inset-x-0 border-t border-gold/20" style={{ top: px(m) }}>
          <span className="absolute left-2 top-1 text-xs">{formatTimeKey(`${String(Math.floor(m / 60) % 24).padStart(2, "0")}:00`)}</span>
        </div>
      ))}

      {/* Bookings and blocks */}
      {items.map((item) => {
        const top = px(item.start);
        const boxHeight = Math.max(px(item.end) - top, 28);
        const common = "absolute left-16 right-2 overflow-hidden rounded-lg border-l-4 px-2 py-1 text-xs leading-tight";

        if (item.kind === "block") {
          return (
            <div
              key={item.id}
              className={`${common} border-stone-500 bg-stone-300 text-stone-900`}
              style={{ top, height: boxHeight }}
            >
              <p className="font-semibold">Blocked</p>
              <p className="truncate">{item.data.reason || "Time off"}</p>
            </div>
          );
        }

        const a = item.data;
        return (
          <Link
            key={item.id}
            to={`/admin/appointments?q=${a.reference}`}
            className={`${common} ${statusStyle[a.status] || statusStyle.completed} hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold`}
            style={{ top, height: boxHeight }}
          >
            <p className="truncate font-semibold">
              {formatTimeKey(a.time)} · {a.customer.name}
            </p>
            <p className="truncate">{a.service.name}</p>
          </Link>
        );
      })}
    </div>
  );
}

export default DayTimeline;
