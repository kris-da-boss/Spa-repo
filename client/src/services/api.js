// The one place that knows where the backend lives and how to talk to it.

// The backend's address. It can be overridden with VITE_API_URL when the site
// is built; otherwise it uses our Render server.
export const API_URL = (
  import.meta.env.VITE_API_URL || "https://spa-repo.onrender.com"
).replace(/\/$/, ""); // remove a trailing slash if there is one

// What we throw when the server answers with a failure. It carries the
// server's own explanation, so pages can react to specific problems.
export class ApiError extends Error {
  constructor(message, { status, code, errors } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status; // e.g. 409
    this.code = code; // e.g. "SLOT_UNAVAILABLE"
    this.errors = errors; // field-by-field problems, if the server listed them
  }
}

// Turn a failed response into an ApiError, using the server's JSON if it sent any
async function toApiError(response) {
  let body = null;
  try {
    body = await response.json();
  } catch {
    // the server did not send JSON; that is fine
  }
  return new ApiError(body?.message || `Request failed with status ${response.status}`, {
    status: response.status,
    code: body?.code,
    errors: body?.errors,
  });
}

// GET a path like "/api/services" and return the JSON answer.
export async function apiGet(path, { signal } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw await toApiError(response);
  return response.json();
}

// POST some data (as JSON) to a path and return the JSON answer.
export async function apiPost(path, body, { signal } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw await toApiError(response);
  return response.json();
}
