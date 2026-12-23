import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiRequest } from "../services/api.js";
import { adminLogin, adminMe } from "../services/adminApi.js";

// Remembers who is signed in. The login token lives in sessionStorage, which
// the browser wipes when the tab is closed, so closing the tab signs you out.
const STORAGE_KEY = "serenity_admin_token";

const readToken = () => {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage can be unavailable (private mode, for example)
  }
};

const saveToken = (token) => {
  try {
    if (token) sessionStorage.setItem(STORAGE_KEY, token);
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // nothing to do: we just will not remember the login after a refresh
  }
};

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [token, setToken] = useState(readToken);
  const [admin, setAdmin] = useState(null);
  // "checking" = a saved login is being verified, "signedIn", or "signedOut"
  const [status, setStatus] = useState(() => (readToken() ? "checking" : "signedOut"));

  const logout = useCallback(() => {
    saveToken(null);
    setToken(null);
    setAdmin(null);
    setStatus("signedOut");
  }, []);

  // On page load: if a login was saved, ask the server whether it is still valid
  useEffect(() => {
    if (status !== "checking") return;
    let cancelled = false;

    adminMe(token)
      .then((me) => {
        if (cancelled) return;
        setAdmin(me);
        setStatus("signedIn");
      })
      .catch(() => {
        if (!cancelled) logout();
      });

    return () => {
      cancelled = true;
    };
    // This should run once, when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(async (email, password) => {
    const result = await adminLogin({ email, password });
    saveToken(result.token);
    setToken(result.token);
    setAdmin(result.admin);
    setStatus("signedIn");
  }, []);

  // Requests to the protected admin API. They attach the token automatically,
  // and if the server says "401: not signed in" (expired login), we sign out.
  const request = useCallback(
    async (method, path, body) => {
      try {
        return await apiRequest(method, path, { body, token });
      } catch (err) {
        if (err.status === 401) logout();
        throw err;
      }
    },
    [token, logout]
  );

  const api = useMemo(
    () => ({
      get: (path) => request("GET", path),
      post: (path, body) => request("POST", path, body),
      patch: (path, body) => request("PATCH", path, body),
      delete: (path) => request("DELETE", path),
    }),
    [request]
  );

  const value = useMemo(
    () => ({ status, admin, login, logout, api }),
    [status, admin, login, logout, api]
  );

  return (
    <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used inside <AdminAuthProvider>");
  }
  return context;
}
