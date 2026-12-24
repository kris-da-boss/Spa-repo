import { Link, NavLink, Outlet } from "react-router-dom";
import { LuLeaf, LuLogOut, LuExternalLink, LuLayoutDashboard, LuCalendarDays, LuSparkles, LuClock, LuCalendarRange, LuImage } from "react-icons/lu";
import Container from "../Container.jsx";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";

// Admin pages: a simple header with navigation and a sign-out button.
const links = [
  { to: "/admin", label: "Dashboard", Icon: LuLayoutDashboard, end: true },
  { to: "/admin/calendar", label: "Calendar", Icon: LuCalendarRange },
  { to: "/admin/appointments", label: "Appointments", Icon: LuCalendarDays },
  { to: "/admin/services", label: "Services", Icon: LuSparkles },
  { to: "/admin/media", label: "Homepage media", Icon: LuImage },
  { to: "/admin/settings", label: "Hours & rules", Icon: LuClock },
];

function AdminLayout() {
  const { admin, logout } = useAdminAuth();

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
      isActive ? "bg-sage-dark text-warm-white" : "hover:bg-beige"
    }`;

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-40 border-b border-gold/30 bg-warm-white/95 backdrop-blur">
        <Container className="flex items-center justify-between gap-3 py-3">
          <Link to="/admin" className="flex min-w-0 items-center gap-2 font-display text-xl font-semibold">
            <LuLeaf className="shrink-0 text-sage-dark" size={22} />
            <span className="truncate">Serenity Admin</span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/"
              target="_blank"
              className="hidden items-center gap-1 rounded-full px-3 py-2 text-sm font-medium hover:bg-beige sm:inline-flex"
            >
              View website
              <LuExternalLink size={14} />
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-full border border-sage-dark px-4 py-2 text-sm font-medium text-sage-dark transition hover:bg-sage-dark hover:text-warm-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <LuLogOut size={16} />
              Sign out
            </button>
          </div>
        </Container>

        <Container className="flex gap-2 overflow-x-auto pb-3">
          {links.map(({ to, label, Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </Container>
      </header>

      <main className="py-8">
        <Container>
          <p className="mb-6 text-sm">Signed in as {admin?.email}</p>
          <Outlet />
        </Container>
      </main>
    </div>
  );
}

export default AdminLayout;
