// All auth requests live here. UI components never call fetch directly.
// Every spot that depends on the backend's contract is tagged @CONNECT-n.
import { API_BASE_URL, ENDPOINTS, USE_MOCK } from "../config/endpoints";
import { callApi, refreshAccessToken } from "./api";
import { mockApi } from "./mockAuth";
import { sessionHint, tokenStore } from "./storage";

// @CONNECT-4  His sign-in / verify response:
//   { success:true, data:{ id:"uuid", tokens:{ access:"..." } } }   (refresh token = httpOnly cookie)
// There is no user object (no name/email), so the "user" is just { id }.
export function extractSession(response) {
  const data = response?.data ?? response ?? {};
  return {
    token: data.tokens?.access ?? null,
    user: data.id ? { id: data.id } : null,
  };
}

function saveSession(session) {
  if (session.token) { tokenStore.set(session.token); sessionHint.set(); }
}

// @CONNECT-8  Sign-in for an unverified email: 403 + errors:"pls verify your email first before signing in"
export function isUnverifiedError(err) {
  return err.status === 403 && /verify your email/i.test(err.message || "");
}

// @CONNECT-3  What we send. Left = his field names, right = our form values.
const payloads = {
  register: ({ firstName, lastName, email, password }) =>
    ({ first_name: firstName, last_name: lastName, email, password }),
  login: ({ email, password }) => ({ email, password }),
  // The live server asks for `email` (its docs only list `id`), so we send both
  verifyEmail: ({ id, email, code }) => ({ ...(id ? { id } : {}), email, otp: code }),
  resendVerification: ({ email }) => ({ email }),
  forgotPassword: ({ email }) => ({ email }),
  verifyResetOtp: ({ email, code }) => ({ email, otp: code }),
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

  async login(input) {
    const res = await run("login", input);
    const session = extractSession(res);
    saveSession(session);
    return session;
  },

  // Verifying the email also signs the user in (his response includes the access token)
  async verifyEmail(input) {
    const res = await run("verifyEmail", input);
    const session = extractSession(res);
    saveSession(session);
    return session;
  },

  // returns { id } (his response: data.id)
  async resendVerification(input) {
    const res = await run("resendVerification", input);
    return { id: res?.data?.id ?? null };
  },

  // Password reset, 3 steps: forgotPassword (sends OTP) -> verifyResetOtp (OTP -> token) -> resetPassword
  forgotPassword: (input) => run("forgotPassword", input),
  async verifyResetOtp(input) {
    const res = await run("verifyResetOtp", input);
    return { token: res?.data?.token ?? null };
  },
  resetPassword: (input) => run("resetPassword", input),

  // On page load: ask for a new access token using the httpOnly cookie. Returns the user { id }.
  async restoreSession() {
    let data;
    if (USE_MOCK) {
      const res = await mockApi.refresh();
      tokenStore.set(res.data.tokens.access);
      data = res.data;
    } else {
      data = await refreshAccessToken();
    }
    return data?.id ? { id: data.id } : {};
  },

  // POST /auth/signout clears the cookie on his side; we clear our memory either way.
  async logout() {
    try {
      if (USE_MOCK) await mockApi.logout();
      else await callApi("logout", { auth: true });
    } finally {
      tokenStore.clear();
      sessionHint.clear();
    }
  },

  // @CONNECT-6  Google (NOT IN DOCS): send the browser to the backend's Google route.
  startGoogle() {
    if (USE_MOCK) { window.location.assign("/auth/callback?token=mock-token"); return; }
    window.location.assign(API_BASE_URL + ENDPOINTS.googleStart.path);
  },
};
