import { apiGet, apiPost } from "./api.js";

// Sign in. -> { token, expiresIn, admin: { email, name } }
export function adminLogin({ email, password }) {
  return apiPost("/api/admin/login", { email, password });
}

// Who does this token belong to? Used to check a saved login is still valid.
export function adminMe(token) {
  return apiGet("/api/admin/me", { token });
}
