import { useEffect, useRef, useState } from "react";
import { LuVideo } from "react-icons/lu";

// A video that behaves like a moving picture:
//  - plays by itself (muted, looping) when it scrolls into view
//  - pauses when it scrolls away, to save battery and data
//  - has no controls and no play button
// If the visitor has "reduce motion" turned on, it stays as a still poster.
//
// `bare` removes the rounded border so it can sit inside another card.
function AutoVideo({ src, poster, label, bare = false, className = "" }) {
  const boxRef = useRef(null);
  const videoRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    const video = videoRef.current;
    if (!box || !video || !src) return;

    // Browsers only allow autoplay when the video is muted.
    video.muted = true;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {}); // ignore if the browser blocks it
        } else {
          video.pause();
        }
      },
      { threshold: 0.5 } // "in view" means at least half of it is visible
    );

    observer.observe(box);
    return () => observer.disconnect();
  }, [src]);

  const frame = bare
    ? "relative h-full w-full overflow-hidden bg-beige"
    : "relative aspect-[4/3] overflow-hidden rounded-3xl border border-gold/40 bg-beige";

  return (
    <div ref={boxRef} className={`${frame} ${className}`}>
      {src && !failed ? (
        <video
          ref={videoRef}
          src={src}
          poster={poster || undefined}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          aria-label={label}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : poster ? (
        <img src={poster} alt={label} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-beige to-sage/30 text-center">
          <LuVideo size={36} className="text-sage-dark" />
          <p className="px-4 text-sm">Video placeholder</p>
        </div>
      )}
    </div>
  );
}

export default AutoVideo;
