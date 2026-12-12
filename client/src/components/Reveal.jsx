import { useEffect, useRef, useState } from "react";

// Wrap anything in <Reveal> and it fades up the first time it scrolls into view.
// `delay` (in seconds) lets neighbouring items appear one after another.
function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // The browser tells us when this element enters the screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect(); // only animate once
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ animationDelay: `${delay}s` }}
      className={`${
        visible ? "motion-safe:animate-fade-up" : "motion-safe:opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default Reveal;
