import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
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
} from "react-icons/lu";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { useAdminPageMeta } from "../../hooks/useAdminPageMeta.js";
import Button from "../../components/Button.jsx";

const iconButton =
  "flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 text-sage-dark transition hover:bg-beige focus:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";

// One list (the videos, or the photo cards)
function MediaSection({ title, hint, kind, items, busyId, confirmId, onToggle, onMove, onAskDelete, onDelete }) {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-semibold">{title}</h2>
          <p className="text-sm">{hint}</p>
        </div>
        <Button to={`/admin/media/new?kind=${kind}`} variant="outline" className="gap-2 !px-5 !py-2">
          <LuPlus size={16} />
          Add
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-gold/30 bg-warm-white p-5">Nothing here yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item, index) => {
            const thumb = item.image || item.poster;
            return (
              <li
                key={item.id}
                className={`rounded-2xl border bg-warm-white p-4 ${
                  item.active ? "border-gold/30" : "border-dashed border-gold/60 opacity-80"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-beige">
                    {thumb ? (
                      <img src={thumb} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <LuImage className="text-sage-dark" size={24} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-2xl font-semibold leading-tight">{item.title}</p>
                    <p className="line-clamp-2 text-sm">{kind === "feature" ? item.tagline || item.description : item.description}</p>
                    {!item.active && (
                      <span className="mt-2 inline-block rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-800">
                        Hidden from the homepage
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button to={`/admin/media/${item.id}`} variant="outline" className="gap-2 !px-4 !py-2">
                    <LuPencil size={16} />
                    Edit
                  </Button>
                  <Button variant="outline" className="gap-2 !px-4 !py-2" disabled={busyId === item.id} onClick={() => onToggle(item)}>
                    {item.active ? <LuEyeOff size={16} /> : <LuEye size={16} />}
                    {item.active ? "Hide" : "Show"}
                  </Button>
                  <span className="ml-auto flex gap-2">
                    <button type="button" className={iconButton} aria-label={`Move ${item.title} up`} disabled={index === 0} onClick={() => onMove(kind, index, -1)}>
                      <LuArrowUp size={18} />
                    </button>
                    <button type="button" className={iconButton} aria-label={`Move ${item.title} down`} disabled={index === items.length - 1} onClick={() => onMove(kind, index, 1)}>
                      <LuArrowDown size={18} />
                    </button>
                    <button type="button" className={iconButton} aria-label={`Delete ${item.title}`} onClick={() => onAskDelete(item.id)}>
                      <LuTrash2 size={18} />
                    </button>
                  </span>
                </div>

                {confirmId === item.id && (
                  <div className="mt-4 rounded-2xl border border-gold/40 bg-beige/60 p-4">
                    <p className="font-semibold">Delete {item.title}?</p>
                    <p className="mt-1 text-sm">It will disappear from the homepage. This cannot be undone.</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button className="!px-5 !py-2" disabled={busyId === item.id} onClick={() => onDelete(item)}>
                        Yes, delete it
                      </Button>
                      <Button variant="outline" className="!px-5 !py-2" onClick={() => onAskDelete(null)}>
                        Keep it
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function AdminMedia() {
  useAdminPageMeta("Homepage media");
  const { api } = useAdminAuth();
  const location = useLocation();

  const [state, setState] = useState({ status: "loading", items: [] });
  const [attempt, setAttempt] = useState(0);
  const [flash, setFlash] = useState(location.state?.flash || null);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/admin/media")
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
    setState((s) => ({ ...s, items: s.items.map((i) => (i.id === updated.id ? updated : i)) }));

  const toggle = async (item) => {
    setBusyId(item.id);
    setError(null);
    setFlash(null);
    try {
      replaceItem(await api.patch(`/api/admin/media/${item.id}`, { active: !item.active }));
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setBusyId(null);
    }
  };

  const move = async (kind, index, direction) => {
    const ofKind = state.items.filter((i) => i.kind === kind);
    const target = index + direction;
    if (target < 0 || target >= ofKind.length) return;
    [ofKind[index], ofKind[target]] = [ofKind[target], ofKind[index]];

    // Show the new order at once, then tell the server
    setState((s) => ({ ...s, items: [...s.items.filter((i) => i.kind !== kind), ...ofKind] }));
    setError(null);
    setFlash(null);
    try {
      await api.post("/api/admin/media/reorder", { kind, ids: ofKind.map((i) => i.id) });
    } catch {
      setError("Couldn't save the new order. Reloading.");
      setAttempt((n) => n + 1);
    }
  };

  const remove = async (item) => {
    setBusyId(item.id);
    setError(null);
    try {
      await api.delete(`/api/admin/media/${item.id}`);
      setState((s) => ({ ...s, items: s.items.filter((i) => i.id !== item.id) }));
      setFlash(`${item.title} was deleted.`);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setBusyId(null);
      setConfirmId(null);
    }
  };

  const features = state.items.filter((i) => i.kind === "feature");
  const gallery = state.items.filter((i) => i.kind === "gallery");

  const shared = { busyId, confirmId, onToggle: toggle, onMove: move, onAskDelete: setConfirmId, onDelete: remove };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-4xl font-semibold">Homepage media</h1>
      <p className="mt-2">The videos, photos and write-ups in the "spa experience" part of your homepage.</p>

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

      {state.status === "loading" && (
        <p className="mt-8 flex items-center gap-3">
          <LuLoader className="animate-spin text-sage-dark" size={22} />
          Loading...
        </p>
      )}
      {state.status === "error" && (
        <div role="alert" className="mt-8 rounded-2xl border border-gold/40 bg-warm-white p-6 text-center">
          <LuTriangleAlert className="mx-auto text-brown" size={30} />
          <p className="mt-3 font-semibold">We couldn't load the media</p>
          <Button onClick={() => setAttempt((n) => n + 1)} className="mt-4">
            Try again
          </Button>
        </div>
      )}

      {state.status === "ready" && (
        <div className="mt-8 space-y-12">
          <MediaSection
            title="Videos with write-ups"
            hint="Moving clips that play on their own, each beside a description."
            kind="feature"
            items={features}
            {...shared}
          />
          <MediaSection
            title="Photo cards"
            hint="Photos with a short caption."
            kind="gallery"
            items={gallery}
            {...shared}
          />
        </div>
      )}
    </div>
  );
}

export default AdminMedia;
