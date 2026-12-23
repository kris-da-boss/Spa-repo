import { useRef, useState } from "react";
import { LuUpload, LuLoader, LuTriangleAlert } from "react-icons/lu";
import { useAdminAuth } from "../../context/AdminAuthContext.jsx";
import { uploadToCloudinary } from "../../services/uploadsApi.js";

const accepted = {
  image: { mime: ["image/jpeg", "image/png", "image/webp"], text: "a JPG, PNG or WebP photo" },
  video: { mime: ["video/mp4", "video/quicktime", "video/webm"], text: "an MP4, MOV or WebM video" },
};

// A button that picks a file from the phone and uploads it.
//   kind:       "image" or "video"
//   onUploaded: called with Cloudinary's answer ({ secure_url, ... })
function MediaUpload({ kind, label, onUploaded, disabled }) {
  const { api } = useAdminAuth();
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(null); // null = not uploading
  const [error, setError] = useState(null);

  const uploading = progress !== null;

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // so the same file can be chosen again later
    if (!file) return;

    setError(null);

    if (!accepted[kind].mime.includes(file.type)) {
      setError(`Please choose ${accepted[kind].text}.`);
      return;
    }

    setProgress(0);
    try {
      const signature = await api.post("/api/admin/uploads/sign", { kind });

      if (file.size > signature.maxBytes) {
        const mb = Math.round(signature.maxBytes / (1024 * 1024));
        throw new Error(`That file is too big. The limit is ${mb} MB.`);
      }

      const result = await uploadToCloudinary({ file, signature, onProgress: setProgress });
      onUploaded(result);
    } catch (err) {
      setError(
        err.status === 503
          ? "Uploads are not set up yet. Check the Cloudinary settings on Render."
          : err.message || "The upload failed. Please try again."
      );
    } finally {
      setProgress(null);
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accepted[kind].mime.join(",")}
        onChange={handleFile}
        className="hidden"
      />

      <button
        type="button"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-2 rounded-full border border-sage-dark px-4 py-2 text-sm font-medium text-sage-dark transition hover:bg-sage-dark hover:text-warm-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed disabled:opacity-50"
      >
        {uploading ? <LuLoader className="animate-spin" size={16} /> : <LuUpload size={16} />}
        {uploading ? `Uploading ${progress}%` : label}
      </button>

      {uploading && (
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-beige" aria-hidden="true">
          <div className="h-full bg-sage-dark transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 flex items-start gap-2 text-sm font-medium text-red-800">
          <LuTriangleAlert className="mt-0.5 shrink-0" size={14} />
          {error}
        </p>
      )}
    </div>
  );
}

export default MediaUpload;
