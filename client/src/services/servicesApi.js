import { apiGet } from "./api.js";

// Every active treatment, in display order
export function getServices(options) {
  return apiGet("/api/services", options);
}
