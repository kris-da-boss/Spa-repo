import { useCallback, useEffect, useState } from "react";
import { apiGet } from "../services/api.js";

// Loads the homepage's photos, videos and write-ups from the server.
// Returns { status: "loading" | "ready" | "error", features, gallery, reload }
export function usePublicMedia() {
  const [state, setState] = useState({ status: "loading", features: [], gallery: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, status: "loading" }));

    apiGet("/api/media")
      .then((res) => {
        if (!cancelled) setState({ status: "ready", features: res.features, gallery: res.gallery });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", features: [], gallery: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, reload };
}
