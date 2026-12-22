import { statusLabels } from "../../utils/status.js";

// A coloured pill showing a booking's status
const styles = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-green-100 text-green-900",
  cancelled: "bg-red-50 text-red-800",
  completed: "bg-stone-200 text-stone-800",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || styles.completed
      }`}
    >
      {statusLabels[status] || status}
    </span>
  );
}

export default StatusBadge;
