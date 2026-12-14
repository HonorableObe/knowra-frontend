import { API_BASE_URL, ENDPOINTS, USE_COOKIES } from "../config/endpoints";
import { tokenStore } from "./storage";

export class ApiError extends Error {
  constructor(message, { status = 0, data = null, fieldErrors = {} } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.fieldErrors = fieldErrors;
  }
}

// @CONNECT-5  How the backend reports errors. Adjust the property names below
// to match the real error JSON (e.g. { message }, { error }, { errors: [...] }).
function readError(data, fallback) {
  if (!data) return { message: fallback, fieldErrors: {} };
  const message =
    (typeof data === "string" && data) ||
    data.message ||
    data.error ||
    (Array.isArray(data.errors) && data.errors[0]?.message) ||
    fallback;
  const fieldErrors = {};
  if (Array.isArray(data.errors)) {
    data.errors.forEach((e) => { if (e?.field) fieldErrors[e.field] = e.message; });
  }
  return { message, fieldErrors };
}

/**
 * Call one of the endpoints defined in config/endpoints.js
 * @param {keyof typeof ENDPOINTS} name
 * @param {object} options { body, query, params, auth }
 */
export async function callApi(name, { body, query, auth = false } = {}) {
  const { method, path } = ENDPOINTS[name];
  const url = new URL(API_BASE_URL + path);
  if (query) Object.entries(query).forEach(([k, v]) => v != null && url.searchParams.set(k, v));

  const headers = { Accept: "application/json" };
  if (body) headers["Content-Type"] = "application/json";

  // @CONNECT-4c  Token header format. Most JWT backends use "Authorization: Bearer <token>".
  if (auth && !USE_COOKIES) {
    const token = tokenStore.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      credentials: USE_COOKIES ? "include" : "same-origin",
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.");
  }

  let data = null;
  const text = await res.text();
  if (text) { try { data = JSON.parse(text); } catch { data = text; } }

  if (!res.ok) {
    const { message, fieldErrors } = readError(data, "Something went wrong. Please try again.");
    throw new ApiError(message, { status: res.status, data, fieldErrors });
  }
  return data;
}
