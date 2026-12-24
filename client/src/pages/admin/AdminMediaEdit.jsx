import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { LuArrowLeft, LuLoader, LuTriangleAlert, LuImage } from "react-icons/lu";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { useAdminPageMeta } from "../../hooks/useAdminPageMeta.js";
import Button from "../../components/Button.jsx";
import FormField from "../../components/booking/FormField.jsx";
import MediaUpload from "../../components/admin/MediaUpload.jsx";
import { optimizeImageUrl, optimizeVideoUrl, posterFromVideoUrl } from "../../utils/cloudinary.js";

const emptyForm = {
  title: "",
  tagline: "",
  description: "",
  benefits: "",
  image: "",
  video: "",
  poster: "",
  active: true,
};

function Preview({ src }) {
  return (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-beige">
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <LuImage className="text-sage-dark" size={26} />}
    </div>
  );
}

function AdminMediaEdit() {
  const { id } = useParams(); // undefined when adding
  const editing = Boolean(id);
  const [searchParams] = useSearchParams();
  useAdminPageMeta(editing ? "Edit media" : "Add media");

  const { api } = useAdminAuth();
  const navigate = useNavigate();

  const [kind, setKind] = useState(searchParams.get("kind") === "gallery" ? "gallery" : "feature");
  const [form, setForm] = useState(emptyForm);
  const [loaded, setLoaded] = useState(editing ? "loading" : "ready");
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState(null);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    if (!editing) return;
    let cancelled = false;

    api
      .get(`/api/admin/media/${id}`)
      .then((m) => {
        if (cancelled) return;
        setKind(m.kind);
        setForm({
          title: m.title,
          tagline: m.tagline,
          description: m.description,
          benefits: m.benefits.join("\n"),
          image: m.image || "",
          video: m.video || "",
          poster: m.poster || "",
          active: m.active,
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

    const lines = (t) => t.split("\n").map((l) => l.trim()).filter(Boolean);
    const payload =
      kind === "feature"
        ? {
            title: form.title,
            tagline: form.tagline,
            description: form.description,
            benefits: lines(form.benefits),
            video: form.video.trim() || null,
            poster: form.poster.trim() || null,
            image: form.image.trim() || null,
            active: form.active,
          }
        : {
            title: form.title,
            description: form.description,
            image: form.image.trim() || null,
            active: form.active,
          };

    try {
      if (editing) await api.patch(`/api/admin/media/${id}`, payload);
      else await api.post("/api/admin/media", { kind, ...payload });

      navigate("/admin/media", { state: { flash: `${form.title.trim()} was saved.` } });
    } catch (err) {
      setFieldErrors(err.errors || {});
      setMessage(err.status === 400 ? err.message : "Something went wrong. Please try again.");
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
        <p className="font-semibold">We couldn't find that item.</p>
        <Button to="/admin/media" className="mt-4">
          Back to homepage media
        </Button>
      </div>
    );
  }

  const isFeature = kind === "feature";

  return (
    <div className="max-w-2xl">
      <Link to="/admin/media" className="inline-flex items-center gap-2 font-medium text-sage-dark hover:underline">
        <LuArrowLeft size={18} />
        Homepage media
      </Link>

      <h1 className="mt-4 font-display text-4xl font-semibold">
        {editing ? "Edit" : "Add"} {isFeature ? "a video with a write-up" : "a photo card"}
      </h1>

      {message && (
        <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 p-3 font-medium text-red-800">
          <LuTriangleAlert className="mt-0.5 shrink-0" size={18} />
          {message}
        </p>
      )}

      <form onSubmit={save} className="mt-6 space-y-5 rounded-2xl border border-gold/30 bg-warm-white p-5 md:p-8">
        <FormField label="Title" name="title" value={form.title} onChange={set("title")} error={fieldErrors.title} maxLength={80} />

        {isFeature && (
          <FormField label="Tagline (optional)" name="tagline" value={form.tagline} onChange={set("tagline")} error={fieldErrors.tagline} maxLength={100} hint="A few words above the title, like “Warmth that melts tension away”." />
        )}

        <FormField
          label={isFeature ? "Write-up" : "Caption"}
          name="description"
          multiline
          value={form.description}
          onChange={set("description")}
          error={fieldErrors.description}
          maxLength={isFeature ? 1000 : 200}
        />

        {isFeature && (
          <FormField label="Benefits" name="benefits" multiline value={form.benefits} onChange={set("benefits")} error={fieldErrors.benefits} hint="One per line (up to 6)." />
        )}

        <div className="space-y-5 rounded-2xl bg-beige/40 p-4">
          {isFeature ? (
            <>
              <p className="font-semibold">Video clip</p>
              <p className="text-sm">
                Short clips (10 to 20 seconds) work best. They play silently and repeat, like a moving photo.
              </p>
              <div className="flex items-center gap-4">
                <Preview src={form.poster || form.image} />
                <div className="min-w-0 flex-1">
                  <FormField label="Video" name="video" value={form.video} onChange={set("video")} error={fieldErrors.video} placeholder="/media/example.mp4" />
                </div>
              </div>
              <MediaUpload
                kind="video"
                label="Upload a video clip"
                onUploaded={(result) =>
                  setForm((f) => ({
                    ...f,
                    video: optimizeVideoUrl(result.secure_url),
                    poster: f.poster || posterFromVideoUrl(result.secure_url),
                  }))
                }
              />
              <FormField label="Cover picture (optional)" name="poster" value={form.poster} onChange={set("poster")} error={fieldErrors.poster} hint="Made for you when you upload a video." />
              <p className="text-sm">
                No video? Use a photo instead.
              </p>
              <FormField label="Photo (optional)" name="image" value={form.image} onChange={set("image")} error={fieldErrors.image} placeholder="/images/example.jpg" />
              <MediaUpload kind="image" label="Upload a photo" onUploaded={(r) => set("image")(optimizeImageUrl(r.secure_url))} />
            </>
          ) : (
            <>
              <p className="font-semibold">Photo</p>
              <div className="flex items-center gap-4">
                <Preview src={form.image} />
                <div className="min-w-0 flex-1">
                  <FormField label="Photo" name="image" value={form.image} onChange={set("image")} error={fieldErrors.image} placeholder="/images/example.jpg" />
                </div>
              </div>
              <MediaUpload kind="image" label="Upload a photo" onUploaded={(r) => set("image")(optimizeImageUrl(r.secure_url))} />
            </>
          )}
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gold/30 bg-cream p-4">
          <input type="checkbox" checked={form.active} onChange={(e) => set("active")(e.target.checked)} className="mt-1 h-5 w-5 accent-[#5f7254]" />
          <span>
            <span className="block font-semibold">Show on the homepage</span>
            <span className="block text-sm">Turn off to hide it without deleting it.</span>
          </span>
        </label>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" className="gap-2" disabled={saving}>
            {saving && <LuLoader className="animate-spin" size={18} />}
            {editing ? "Save changes" : "Add"}
          </Button>
          <Button to="/admin/media" variant="outline">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AdminMediaEdit;
