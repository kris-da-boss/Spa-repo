import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getServices } from "../services/servicesApi.js";

// A "context" is a shared box of data that any component can open, so we
// don't have to pass the services list down through every page by hand.
const ServicesContext = createContext(null);

export function ServicesProvider({ children }) {
  const [services, setServices] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading", "ready" or "error"
  const [slow, setSlow] = useState(false); // true if it is taking a while
  const [attempt, setAttempt] = useState(0); // bump this number to try again

  useEffect(() => {
    let cancelled = false; // true once this effect has been cleaned up
    const controller = new AbortController();

    setStatus("loading");
    setSlow(false);

    // The free server can take up to a minute to wake up. After 4 seconds
    // we tell the visitor what is happening.
    const slowTimer = setTimeout(() => setSlow(true), 4000);
    // After 75 seconds we give up and show an error.
    const giveUpTimer = setTimeout(() => controller.abort(), 75000);

    getServices({ signal: controller.signal })
      .then((list) => {
        if (cancelled) return;
        setServices(list);
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return; // we cancelled it ourselves, nothing went wrong
        setStatus("error");
      })
      .finally(() => {
        clearTimeout(slowTimer);
        clearTimeout(giveUpTimer);
      });

    return () => {
      cancelled = true;
      clearTimeout(slowTimer);
      clearTimeout(giveUpTimer);
      controller.abort();
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  const value = useMemo(
    () => ({
      services,
      status,
      slow,
      reload,
      // Look up one service by its slug, e.g. findService("pedicure")
      findService: (slug) => services.find((s) => s.slug === slug),
    }),
    [services, status, slow, reload]
  );

  return (
    <ServicesContext.Provider value={value}>
      {children}
    </ServicesContext.Provider>
  );
}

// Any component calls useServices() to open the box.
export function useServices() {
  const context = useContext(ServicesContext);
  if (!context) {
    throw new Error("useServices must be used inside <ServicesProvider>");
  }
  return context;
}
