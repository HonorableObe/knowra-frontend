// All auth requests live here. UI components never call fetch directly.
// Every spot that depends on the backend's contract is tagged @CONNECT-n.
import { API_BASE_URL, ENDPOINTS, USE_COOKIES, USE_MOCK } from "../config/endpoints";
import { callApi } from "./api";
import { mockApi } from "./mockAuth";
import { tokenStore, userStore } from "./storage";

// @CONNECT-4  His sign-in / verify response (from his docs):
//   { success:true, message:"...", data:{ id:"uuid", tokens:{ access:"...", refresh:"..." } } }
// There is NO user object (no name/email), so the "user" we keep is just { id }.
export function extractSession(response) {
  const data = response?.data ?? response ?? {};
  return {
    token: data.tokens?.access ?? null,
    refresh: data.tokens?.refresh ?? null,
    user: data.id ? { id: data.id } : null,
  };
}

// Save a session after sign-in or after email verification
function saveSession(session, remember = true) {
  if (!USE_COOKIES && session.token) tokenStore.set(session.token, remember, session.refresh);
  if (session.user) userStore.set(session.user, remember);
}

// @CONNECT-8  Sign-in for an unverified email returns 403 with
// errors:"pls verify your email first before signing in"
// (a different 403, "you cannot perform this action", must NOT match this)
export function isUnverifiedError(err) {
  return err.status === 403 && /verify your email/i.test(err.message || "");
}

// @CONNECT-3  What we send. Left = his field names (from his docs), right = our form values.
const payloads = {
  register: ({ firstName, lastName, email, password }) =>
    ({ first_name: firstName, last_name: lastName, email, password }),
  login: ({ email, password }) => ({ email, password }),
  verifyEmail: ({ id, code }) => ({ id, otp: code }),
  resendVerification: ({ email }) => ({ email }),
  // NOT IN DOCS (guesses until he documents them):
  forgotPassword: ({ email }) => ({ email }),
  resetPassword: ({ token, password }) => ({ token, password }),
};

const run = (name, input, opts = {}) =>
  USE_MOCK ? mockApi[name](input) : callApi(name, { body: payloads[name]?.(input), ...opts });

export const authService = {
  // returns { id } so the verify screen knows which user to verify
  async register(input) {
    const res = await run("register", input);
    return { id: res?.data?.id ?? null };
  },

  async login(input, remember = true) {
    const res = await run("login", input);
    const session = extractSession(res);
    saveSession(session, remember);
    return session;
  },

  // Verifying the email also logs the user in (his response includes the tokens)
  async verifyEmail(input) {
    const res = await run("verifyEmail", input);
    const session = extractSession(res);
    saveSession(session, true);
    return session;
  },

  // returns { id } (his response: data.id)
  async resendVerification(input) {
    const res = await run("resendVerification", input);
    return { id: res?.data?.id ?? null };
  },

  forgotPassword: (input) => run("forgotPassword", input),
  resetPassword: (input) => run("resetPassword", input),

  // @CONNECT-4d  No "who am I" endpoint is documented, so we use the user saved at login.
  // When he adds one, set ENDPOINTS.me in config/endpoints.js and it is used automatically.
  async me() {
    if (!ENDPOINTS.me || USE_MOCK) return userStore.get();
    const res = await callApi("me", { auth: true });
    return res?.data ?? res?.user ?? res;
  },

  // No logout endpoint is documented, so logging out clears the saved login.
  async logout() {
    try {
      if (ENDPOINTS.logout && !USE_MOCK) await callApi("logout", { auth: true });
    } finally {
      tokenStore.clear();
    }
  },

  // @CONNECT-6  Google (NOT IN DOCS): send the browser to the backend's Google route.
  startGoogle() {
    if (USE_MOCK) { window.location.assign("/auth/callback?token=mock-token"); return; }
    window.location.assign(API_BASE_URL + ENDPOINTS.googleStart.path);
  },
};