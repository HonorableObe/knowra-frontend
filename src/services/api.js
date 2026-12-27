import { API_BASE_URL, ENDPOINTS } from "../config/endpoints";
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

// His backend uses snake_case field names; our forms use camelCase.
const FIELD_MAP = { first_name: "firstName", last_name: "lastName" };
const capitalise = (s) => (typeof s === "string" && s ? s[0].toUpperCase() + s.slice(1) : s);

// @CONNECT-5  His error format (from his docs):
//   { success:false, message:"bad request", errors:"invalid or expired otp" }          <- errors is a text
//   { success:false, message:"bad request", errors:[{ path:["first_name"], message }]} <- errors is a list
function readError(data, fallback) {
  if (!data) return { message: fallback, fieldErrors: {} };
  if (typeof data === "string") return { message: data, fieldErrors: {} };

  const fieldErrors = {};
  let message = null;

  if (Array.isArray(data.errors)) {
    data.errors.forEach((e) => {
      const field = Array.isArray(e?.path) ? e.path[0] : e?.field;
      if (field) fieldErrors[FIELD_MAP[field] || field] = capitalise(e.message);
    });
    if (Object.keys(fieldErrors).length) message = "Please check the highlighted fields.";
    else message = data.errors[0]?.message;
  } else if (typeof data.errors === "string") {
    message = data.errors;
    // sometimes the zod error list arrives as TEXT: '[{"path":["email"],"message":"..."}]'
    if (message.trim().startsWith("[")) {
      try {
        const list = JSON.parse(message);
        list.forEach((e) => { const f = Array.isArray(e?.path) ? e.path[0] : null; if (f) fieldErrors[FIELD_MAP[f] || f] = capitalise(e.message); });
        message = list.map((e) => `${e.path?.join(".") || "field"}: ${e.message}`).join(" · ");
      } catch { /* keep the text as is */ }
    }
  }

  return { message: capitalise(message || data.message || data.error || fallback), fieldErrors };
}

/**
 * Call one of the endpoints defined in config/endpoints.js
 * - credentials: "include" so the browser sends/receives his httpOnly refresh cookie
 * - auth: true adds  Authorization: Bearer <access token>
 * - if a protected call answers 401, we refresh the access token once and try again
 */
export async function callApi(name, { body, form, params, query, auth = false, retried = false } = {}) {
  const endpoint = ENDPOINTS[name];
  if (!endpoint) throw new ApiError("This feature isn't connected to the backend yet.");
  const { method } = endpoint;
  // :name in the path is replaced from `params`, e.g. /users/profiles/:profileId
  let path = endpoint.path;
  if (params) Object.entries(params).forEach(([k, v]) => { path = path.replace(`:${k}`, encodeURIComponent(v)); });

  const url = new URL(API_BASE_URL + path);
  if (query) Object.entries(query).forEach(([k, v]) => v != null && url.searchParams.set(k, v));

  const headers = { Accept: "application/json" };
  if (body && !form) headers["Content-Type"] = "application/json"; // for FormData the browser sets the type itself
  if (auth) {
    const token = tokenStore.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: form || (body ? JSON.stringify(body) : undefined),
      credentials: "include",
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.");
  }

  let data = null;
  const text = await res.text();
  if (text) { try { data = JSON.parse(text); } catch { data = text; } }

  if (res.status === 401 && auth && !retried) {
    try { await refreshAccessToken(); } catch { /* fall through to the error below */ }
    if (tokenStore.get()) return callApi(name, { body, form, params, query, auth, retried: true });
  }

  if (!res.ok) {
    const { message, fieldErrors } = readError(data, "Something went wrong. Please try again.");
    throw new ApiError(message, { status: res.status, data, fieldErrors });
  }
  return data;
}

// Ask the backend for a new access token using the httpOnly cookie (POST /auth/refresh, no body).
// Several callers at once share one request.
let refreshing = null;
export function refreshAccessToken() {
  if (!refreshing) {
    refreshing = callApi("refresh")
      .then((res) => {
        const access = res?.data?.tokens?.access;
        if (!access) throw new ApiError("Session expired. Please sign in again.", { status: 401 });
        tokenStore.set(access);
        return res.data; // { id, tokens: { access } }
      })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}
