// The one place that knows where the backend lives and how to talk to it.

// The backend's address. It can be overridden with VITE_API_URL when the site
// is built; otherwise it uses our Render server.
export const API_URL = (
  import.meta.env.VITE_API_URL || "https://spa-repo.onrender.com"
).replace(/\/$/, ""); // remove a trailing slash if there is one

// GET a path like "/api/services" and return the JSON answer.
// Throws an error if the server can't be reached or answers with a failure.
export async function apiGet(path, { signal } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    signal,
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    const error = new Error(`Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}
