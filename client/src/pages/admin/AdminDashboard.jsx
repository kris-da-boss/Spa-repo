import { LuSparkles } from "react-icons/lu";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { useAdminPageMeta } from "../../hooks/useAdminPageMeta.js";

function AdminDashboard() {
  useAdminPageMeta("Dashboard");
  const { admin } = useAdminAuth();

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">
        Welcome back, {admin?.name || "Owner"}
      </h1>
      <div className="mt-6 flex items-start gap-4 rounded-2xl border border-gold/30 bg-warm-white p-6">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-beige text-sage-dark">
          <LuSparkles size={22} />
        </span>
        <p>
          You're signed in. Your overview of bookings, and the tools to confirm,
          cancel and reschedule them, are added in the next steps.
        </p>
      </div>
    </div>
  );
}

export default AdminDashboard;
