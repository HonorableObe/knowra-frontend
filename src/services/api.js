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

// His backend uses snake_case field names; our forms use camelCase.
const FIELD_MAP = { first_name: "firstName", last_name: "lastName" };
const capitalise = (s) => (typeof s === "string" && s ? s[0].toUpperCase() + s.slice(1) : s);

// @CONNECT-5  His error format (from his docs):
//   { success:false, message:"bad request", errors:"invalid or expired otp" }          <- errors is a text
//   { success:false, message:"bad request", errors:[{ path:["first_name"], message }]} <- errors is a list
// The useful text is in `errors`; `message` is only a generic label.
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
  }

  return { message: capitalise(message || data.message || data.error || fallback), fieldErrors };
}

/**
 * Call one of the endpoints defined in config/endpoints.js
 * @param {keyof typeof ENDPOINTS} name
 * @param {object} options { body, query, auth }
 */
export async function callApi(name, { body, query, auth = false } = {}) {
  const endpoint = ENDPOINTS[name];
  if (!endpoint) throw new ApiError("This feature isn't connected to the backend yet.");
  const { method, path } = endpoint;

  const url = new URL(API_BASE_URL + path);
  if (query) Object.entries(query).forEach(([k, v]) => v != null && url.searchParams.set(k, v));

  const headers = { Accept: "application/json" };
  if (body) headers["Content-Type"] = "application/json";

  // @CONNECT-4c  Token header. His docs don't say yet; "Authorization: Bearer <token>" is the usual format.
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