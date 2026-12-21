import { useCallback, useEffect, useState } from "react";
import { getBookingSettings } from "../services/bookingApi.js";

// Loads the booking rules from the server when the booking page opens.
// Returns { status: "loading" | "ready" | "error", settings, reload }
export function useBookingSettings() {
  const [state, setState] = useState({ status: "loading", settings: null });
  const [attempt, setAttempt] = useState(0); // bump to try again

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    setState({ status: "loading", settings: null });

    getBookingSettings({ signal: controller.signal })
      .then((settings) => {
        if (!cancelled) setState({ status: "ready", settings });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", settings: null });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, reload };
}
