import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LuArrowLeft, LuLoader, LuTriangleAlert, LuImage } from "react-icons/lu";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { useAdminPageMeta } from "../../hooks/useAdminPageMeta.js";
import Button from "../../components/Button.jsx";
import FormField from "../../components/booking/FormField.jsx";
import MediaUpload from "../../components/admin/MediaUpload.jsx";
import { optimizeImageUrl, optimizeVideoUrl, posterFromVideoUrl } from "../../utils/cloudinary.js";

const emptyForm = {
  name: "",
  summary: "",
  description: "",
  price: "",
  duration: "60",
  benefits: "",
  expect: "",
  image: "",
  video: "",
  poster: "",
  featured: false,
  active: true,
};

// Turn the text boxes into what the server expects
function toPayload(form) {
  const lines = (text) => text.split("\n").map((l) => l.trim()).filter(Boolean);
  return {
    name: form.name,
    summary: form.summary,
    description: form.description,
    price: form.price === "" ? NaN : Number(form.price),
    duration: form.duration === "" ? NaN : Number(form.duration),
    benefits: lines(form.benefits),
    expect: lines(form.expect),
    image: form.image.trim() || null,
    video: form.video.trim() || null,
    poster: form.poster.trim() || null,
    featured: form.featured,
    active: form.active,
  };
}

function Toggle({ label, hint, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gold/30 bg-cream p-4">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-5 w-5 accent-[#5f7254]"
      />
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="block text-sm">{hint}</span>
      </span>
    </label>
  );
}

function AdminServiceEdit() {
  const { id } = useParams(); // undefined when adding a new service
  const editing = Boolean(id);
  useAdminPageMeta(editing ? "Edit service" : "Add service");

  const { api } = useAdminAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [loaded, setLoaded] = useState(editing ? "loading" : "ready"); // loading, ready, error
  const [slug, setSlug] = useState(null);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState(null);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  // When editing, fetch the existing service and fill the form
  useEffect(() => {
    if (!editing) return;
    let cancelled = false;

    api
      .get(`/api/admin/services/${id}`)
      .then((s) => {
        if (cancelled) return;
        setSlug(s.slug);
        setForm({
          name: s.name,
          summary: s.summary,
          description: s.description,
          price: String(s.price),
          duration: String(s.duration),
          benefits: s.benefits.join("\n"),
          expect: s.expect.join("\n"),
          image: s.image || "",
          video: s.video || "",
          poster: s.poster || "",
          featured: s.featured,
          active: s.active,
        });
        setLoaded("ready");
      })
      .catch(() => {
        if (!cancelled) setLoaded("error");
      });

    return () => {
      cancelled = true;
    };
  }, [api, id, editing]);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});
    setMessage(null);

    try {
      const payload = toPayload(form);
      if (editing) await api.patch(`/api/admin/services/${id}`, payload);
      else await api.post("/api/admin/services", payload);

      navigate("/admin/services", { state: { flash: `${form.name.trim()} was saved.` } });
    } catch (err) {
      setFieldErrors(err.errors || {});
      setMessage(
        err.status === 400 || err.status === 409
          ? err.message
          : "Something went wrong. Please try again."
      );
      setSaving(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (loaded === "loading") {
    return (
      <p className="flex items-center gap-3">
        <LuLoader className="animate-spin text-sage-dark" size={22} />
        Loading...
      </p>
    );
  }
  if (loaded === "error") {
    return (
      <div role="alert" className="rounded-2xl border border-gold/40 bg-warm-white p-6 text-center">
        <p className="font-semibold">We couldn't find that service.</p>
        <Button to="/admin/services" className="mt-4">
          Back to services
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <Link to="/admin/services" className="inline-flex items-center gap-2 font-medium text-sage-dark hover:underline">
        <LuArrowLeft size={18} />
        All services
      </Link>

      <h1 className="mt-4 font-display text-4xl font-semibold">
        {editing ? "Edit service" : "Add a service"}
      </h1>
      {editing && slug && (
        <p className="mt-1 text-sm">Web address: /services/{slug}</p>
      )}

      {message && (
        <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 p-3 font-medium text-red-800">
          <LuTriangleAlert className="mt-0.5 shrink-0" size={18} />
          {message}
        </p>
      )}

      <form onSubmit={save} className="mt-6 space-y-5 rounded-2xl border border-gold/30 bg-warm-white p-5 md:p-8">
        <FormField label="Name" name="name" value={form.name} onChange={set("name")} error={fieldErrors.name} maxLength={80} />
        <FormField label="Short summary" name="summary" value={form.summary} onChange={set("summary")} error={fieldErrors.summary} maxLength={200} hint="One sentence shown on the service card." />
        <FormField label="Description" name="description" multiline value={form.description} onChange={set("description")} error={fieldErrors.description} maxLength={2000} />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Price (Naira)" name="price" type="number" inputMode="numeric" min="0" step="500" value={form.price} onChange={set("price")} error={fieldErrors.price} />
          <FormField label="Duration (minutes)" name="duration" type="number" inputMode="numeric" min="5" max="480" step="5" value={form.duration} onChange={set("duration")} error={fieldErrors.duration} />
        </div>

        <FormField label="Benefits" name="benefits" multiline value={form.benefits} onChange={set("benefits")} error={fieldErrors.benefits} hint="One benefit per line (up to 8)." />
        <FormField label="What to expect" name="expect" multiline value={form.expect} onChange={set("expect")} error={fieldErrors.expect} hint="One step per line (up to 8)." />

        <div className="space-y-5 rounded-2xl bg-beige/40 p-4">
          <p className="font-semibold">Pictures and video</p>
          <p className="text-sm">
            Upload from your phone, or paste an address such as /images/services/pedicure.jpg.
          </p>
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-beige">
              {form.image ? (
                <img src={form.image} alt="" className="h-full w-full object-cover" />
              ) : (
                <LuImage className="text-sage-dark" size={26} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <FormField label="Picture" name="image" value={form.image} onChange={set("image")} error={fieldErrors.image} placeholder="/images/services/example.jpg" />
            </div>
          </div>
          <MediaUpload
            kind="image"
            label="Upload a photo"
            onUploaded={(result) => set("image")(optimizeImageUrl(result.secure_url))}
          />
          <FormField label="Moving clip (optional)" name="video" value={form.video} onChange={set("video")} error={fieldErrors.video} placeholder="/media/services/example.mp4" />
          <MediaUpload
            kind="video"
            label="Upload a video clip"
            onUploaded={(result) => {
              // Use the compressed video, and make a cover picture from it automatically
              setForm((f) => ({
                ...f,
                video: optimizeVideoUrl(result.secure_url),
                poster: f.poster || posterFromVideoUrl(result.secure_url),
              }));
            }}
          />
          <p className="text-sm">
            Short clips (10 to 20 seconds) work best. They play silently and repeat, like a moving photo.
          </p>
          <FormField label="Clip cover picture (optional)" name="poster" value={form.poster} onChange={set("poster")} error={fieldErrors.poster} placeholder="/media/services/example.jpg" />
        </div>

        <Toggle label="Show on the homepage" hint="Featured services appear in the homepage selection." checked={form.featured} onChange={set("featured")} />
        <Toggle label="Visible to customers" hint="Turn off to hide it from the website and the booking page." checked={form.active} onChange={set("active")} />

        <div className="flex flex-wrap gap-3">
          <Button type="submit" className="gap-2" disabled={saving}>
            {saving && <LuLoader className="animate-spin" size={18} />}
            {editing ? "Save changes" : "Add service"}
          </Button>
          <Button to="/admin/services" variant="outline">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AdminServiceEdit;
