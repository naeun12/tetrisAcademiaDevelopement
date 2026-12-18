/** @format */

// Central API client. URLs come from environment variables (see .env.example); no secrets live in the browser.
export const API = import.meta.env?.VITE_API_URL || "http://localhost:8000/api";
export const WS_URL = import.meta.env?.VITE_WS_URL || "ws://localhost:8081";
export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem("riftstack-token");
    } catch {
      return null;
    }
  },
  set: (t) => {
    try {
      localStorage.setItem("riftstack-token", t);
    } catch {}
  },
  clear: () => {
    try {
      localStorage.removeItem("riftstack-token");
    } catch {}
  },
};
export async function api(path, { method, body, auth = true } = {}) {
  const h = { "Content-Type": "application/json" },
    t = tokenStore.get();
  if (auth && t) h.Authorization = "Bearer " + t;
  let r;
  try {
    r = await fetch(API + path, {
      method: method || (body ? "POST" : "GET"),
      headers: h,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      "Cannot reach the game server. Is the PHP backend running?",
    );
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok)
    throw Object.assign(new Error(j.error || "Request failed"), {
      status: r.status,
    });
  return j;
}
