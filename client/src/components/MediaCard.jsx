import { useState } from "react";
import { LuImage, LuVideo, LuPlay, LuTriangleAlert } from "react-icons/lu";

// One tile in the gallery. It can show:
//  - a real image
//  - a video poster with a play button (tap to play inside the card)
//  - a placeholder tile when no file has been supplied yet
function MediaCard({ item }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  const isVideo = item.type === "video";
  const TypeIcon = isVideo ? LuVideo : LuImage;
  const hasFile = Boolean(item.src);

  let content;

  if (!hasFile) {
    // Placeholder tile
    content = (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-beige to-sage/30 text-center">
        <TypeIcon size={36} className="text-sage-dark" />
        <p className="px-4 text-sm">
          {isVideo ? "Video placeholder" : "Photo placeholder"}
        </p>
      </div>
    );
  } else if (!isVideo) {
    // Real image
    content = (
      <img
        src={item.src}
        alt={item.title}
        loading="lazy"
        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
    );
  } else if (failed) {
    // The video could not load: show a friendly message instead of a broken player
    content = (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-beige px-4 text-center">
        <LuTriangleAlert size={30} className="text-brown" />
        <p className="text-sm">Sorry, this video can't be played right now.</p>
      </div>
    );
  } else if (playing) {
    // Playing: muted so it never blasts sound; the viewer can unmute with the controls
    content = (
      <video
        src={item.src}
        poster={item.poster || undefined}
        controls
        autoPlay
        muted
        playsInline
        preload="metadata"
        onError={() => setFailed(true)}
        className="h-full w-full bg-black object-cover"
      />
    );
  } else {
    // Poster with a play button
    content = (
      <button
        type="button"
        onClick={() => setPlaying(true)}
        aria-label={`Play video: ${item.title}`}
        className="relative block h-full w-full focus:outline-none focus-visible:ring-4 focus-visible:ring-gold"
      >
        {item.poster ? (
          <img
            src={item.poster}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-beige to-sage/30" />
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-brown/20 transition group-hover:bg-brown/30">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-warm-white/90 text-sage-dark shadow-lg transition group-hover:scale-110">
            <LuPlay size={26} className="ml-1" />
          </span>
        </span>
      </button>
    );
  }

  return (
    <figure className="group overflow-hidden rounded-2xl border border-gold/30 bg-warm-white">
      <div className="aspect-[4/3] overflow-hidden">{content}</div>
      <figcaption className="flex items-start gap-3 p-4">
        <TypeIcon size={18} className="mt-1 shrink-0 text-sage-dark" />
        <span>
          <span className="block font-display text-xl font-semibold">
            {item.title}
          </span>
          <span className="block text-sm">{item.caption}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export default MediaCard;
