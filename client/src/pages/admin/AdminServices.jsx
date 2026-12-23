import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LuPlus,
  LuPencil,
  LuEye,
  LuEyeOff,
  LuTrash2,
  LuArrowUp,
  LuArrowDown,
  LuImage,
  LuLoader,
  LuTriangleAlert,
  LuCircleCheck,
  LuStar,
} from "react-icons/lu";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { useAdminPageMeta } from "../../hooks/useAdminPageMeta.js";
import Button from "../../components/Button.jsx";
import { formatPrice, formatDuration } from "../../utils/format.js";

const iconButton =
  "flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 text-sage-dark transition hover:bg-beige focus:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";

function AdminServices() {
  useAdminPageMeta("Services");
  const { api } = useAdminAuth();
  const location = useLocation();

  const [state, setState] = useState({ status: "loading", items: [] });
  const [attempt, setAttempt] = useState(0);
  const [flash, setFlash] = useState(location.state?.flash || null); // "Saved" message
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, status: "loading" }));

    api
      .get("/api/admin/services")
      .then((items) => {
        if (!cancelled) setState({ status: "ready", items });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", items: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [api, attempt]);

  const replaceItem = (updated) =>
    setState((s) => ({
      ...s,
      items: s.items.map((i) => (i.id === updated.id ? updated : i)),
    }));

  const toggleActive = async (item) => {
    setBusyId(item.id);
    setError(null);
    setFlash(null);
    try {
      replaceItem(await api.patch(`/api/admin/services/${item.id}`, { active: !item.active }));
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setBusyId(null);
    }
  };

  // Swap a service with its neighbour, then tell the server the new order
  const move = async (index, direction) => {
    const items = [...state.items];
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];

    setState((s) => ({ ...s, items })); // show it straight away
    setError(null);
    setFlash(null);
    try {
      await api.post("/api/admin/services/reorder", { ids: items.map((i) => i.id) });
    } catch {
      setError("Couldn't save the new order. Reloading the list.");
      setAttempt((n) => n + 1);
    }
  };

  const remove = async (item) => {
    setBusyId(item.id);
    setError(null);
    try {
      await api.delete(`/api/admin/services/${item.id}`);
      setState((s) => ({ ...s, items: s.items.filter((i) => i.id !== item.id) }));
      setFlash(`${item.name} was deleted.`);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setBusyId(null);
      setConfirmDeleteId(null);
    }
  };

  const { status, items } = state;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-semibold">Services</h1>
        <Button to="/admin/services/new" className="gap-2 !px-5 !py-2">
          <LuPlus size={18} />
          Add service
        </Button>
      </div>

      {flash && (
        <p role="status" className="mt-5 flex items-start gap-2 rounded-xl bg-green-50 p-3 font-medium text-green-900">
          <LuCircleCheck className="mt-0.5 shrink-0" size={18} />
          {flash}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 p-3 font-medium text-red-800">
          <LuTriangleAlert className="mt-0.5 shrink-0" size={18} />
          {error}
        </p>
      )}

      {status === "loading" && items.length === 0 && (
        <p className="mt-8 flex items-center gap-3">
          <LuLoader className="animate-spin text-sage-dark" size={22} />
          Loading services...
        </p>
      )}

      {status === "error" && (
        <div role="alert" className="mt-8 rounded-2xl border border-gold/40 bg-warm-white p-6 text-center">
          <LuTriangleAlert className="mx-auto text-brown" size={30} />
          <p className="mt-3 font-semibold">We couldn't load the services</p>
          <Button onClick={() => setAttempt((n) => n + 1)} className="mt-4">
            Try again
          </Button>
        </div>
      )}

      {status === "ready" && (
        <ul className="mt-6 space-y-3">
          {items.map((item, index) => (
            <li
              key={item.id}
              className={`rounded-2xl border bg-warm-white p-4 ${
                item.active ? "border-gold/30" : "border-dashed border-gold/60 opacity-80"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-beige">
                  {item.image ? (
                    <img src={item.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <LuImage className="text-sage-dark" size={24} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-display text-2xl font-semibold leading-tight">{item.name}</p>
                  <p className="text-sm">
                    {formatPrice(item.price)} &middot; {formatDuration(item.duration)}
                    {item.bookingCount > 0 &&
                      ` · ${item.bookingCount} ${item.bookingCount === 1 ? "booking" : "bookings"}`}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {!item.active && (
                      <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-800">
                        Hidden from customers
                      </span>
                    )}
                    {item.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                        <LuStar size={12} />
                        On the homepage
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Button to={`/admin/services/${item.id}`} variant="outline" className="gap-2 !px-4 !py-2">
                  <LuPencil size={16} />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  className="gap-2 !px-4 !py-2"
                  disabled={busyId === item.id}
                  onClick={() => toggleActive(item)}
                >
                  {item.active ? <LuEyeOff size={16} /> : <LuEye size={16} />}
                  {item.active ? "Hide" : "Show"}
                </Button>

                <span className="ml-auto flex gap-2">
                  <button
                    type="button"
                    className={iconButton}
                    aria-label={`Move ${item.name} up`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <LuArrowUp size={18} />
                  </button>
                  <button
                    type="button"
                    className={iconButton}
                    aria-label={`Move ${item.name} down`}
                    disabled={index === items.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <LuArrowDown size={18} />
                  </button>
                  <button
                    type="button"
                    className={iconButton}
                    aria-label={`Delete ${item.name}`}
                    onClick={() => setConfirmDeleteId(item.id)}
                  >
                    <LuTrash2 size={18} />
                  </button>
                </span>
              </div>

              {confirmDeleteId === item.id && (
                <div className="mt-4 rounded-2xl border border-gold/40 bg-beige/60 p-4">
                  <p className="font-semibold">Delete {item.name}?</p>
                  <p className="mt-1 text-sm">
                    {item.bookingCount > 0
                      ? "This service has bookings, so it can't be deleted. Use Hide instead."
                      : "This cannot be undone."}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      className="!px-5 !py-2"
                      disabled={busyId === item.id || item.bookingCount > 0}
                      onClick={() => remove(item)}
                    >
                      Yes, delete it
                    </Button>
                    <Button variant="outline" className="!px-5 !py-2" onClick={() => setConfirmDeleteId(null)}>
                      Keep it
                    </Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-6 text-sm">
        The order here is the order customers see. Hidden services stay in your records but
        disappear from the website and the booking page.
      </p>
    </div>
  );
}

export default AdminServices;
