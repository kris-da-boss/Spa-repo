import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { LuLeaf, LuEye, LuEyeOff, LuLoader, LuTriangleAlert } from "react-icons/lu";
import Button from "../../components/Button.jsx";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { useAdminPageMeta } from "../../hooks/useAdminPageMeta.js";

const inputClass =
  "mt-2 w-full rounded-xl border border-gold/50 bg-cream px-4 py-3 text-brown placeholder:text-brown/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold";

function AdminLogin() {
  useAdminPageMeta("Sign in");

  const { status, login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Already signed in? Go straight to the dashboard.
  if (status === "signedIn") return <Navigate to="/admin" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await login(email, password);
      // Back to the page they were trying to reach, or the dashboard
      navigate(location.state?.from || "/admin", { replace: true });
    } catch (err) {
      setError(
        err.status === 401 || err.status === 429 || err.status === 503
          ? err.message
          : "Sorry, something went wrong. Please try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-beige to-cream px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-dark text-warm-white">
            <LuLeaf size={26} />
          </span>
          <h1 className="mt-4 font-display text-4xl font-semibold">Admin sign in</h1>
          <p className="mt-2">Serenity Wellness and Relaxation</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5 rounded-2xl border border-gold/40 bg-warm-white p-6 shadow-lg md:p-8"
        >
          <div>
            <label htmlFor="admin-email" className="font-semibold">
              Email address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              inputMode="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={120}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="font-semibold">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                maxLength={200}
                className={`${inputClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 mt-1 -translate-y-1/2 rounded-full p-2 text-sage-dark hover:bg-beige focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                {showPassword ? <LuEyeOff size={20} /> : <LuEye size={20} />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-red-700 bg-red-50 p-4 text-red-800"
            >
              <LuTriangleAlert className="mt-0.5 shrink-0" size={20} />
              <p>{error}</p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full gap-2"
            disabled={submitting || !email || !password}
          >
            {submitting ? (
              <>
                <LuLoader className="animate-spin" size={18} />
                Signing in...
              </>
            ) : (
              "Sign in"
            )}
          </Button>
        </form>
      </div>
    </main>
  );
}

export default AdminLogin;
