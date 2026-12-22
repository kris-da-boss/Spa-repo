import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LuLoader } from "react-icons/lu";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";

// A gate for the admin area. Anyone not signed in is sent to the login page.
// (This only hides the pages. The REAL protection is the server refusing to
// give admin data without a valid token.)
function RequireAdmin() {
  const { status } = useAdminAuth();
  const location = useLocation();

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3">
        <LuLoader className="animate-spin text-sage-dark" size={24} />
        Checking your login...
      </div>
    );
  }

  if (status !== "signedIn") {
    // Remember where they were heading so we can send them back after login
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

export default RequireAdmin;
