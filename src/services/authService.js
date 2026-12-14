// All auth requests live here. UI components never call fetch directly.
// Every spot that depends on the backend's contract is tagged @CONNECT-n.
import { API_BASE_URL, ENDPOINTS, USE_COOKIES, USE_MOCK } from "../config/endpoints";
import { callApi } from "./api";
import { mockApi } from "./mockAuth";
import { tokenStore } from "./storage";

// @CONNECT-4  Where the token + user live in a successful login response.
// Change these lines to match the real response, e.g. data.data.accessToken
export function extractSession(data) {
  return {
    token: data?.token ?? data?.accessToken ?? null,
    user: data?.user ?? null,
  };
}

// @CONNECT-8  How the backend tells us "email not verified yet" on login.
export function isUnverifiedError(err) {
  return err.status === 403 && /verif/i.test(err.message || "");
}

// @CONNECT-3  Request body field names. Change keys if the backend expects
// something different (e.g. first_name, confirmPassword, otp instead of code).
const payloads = {
  register: ({ firstName, lastName, email, password, confirmPassword }) =>
    ({ firstName, lastName, email, password, confirmPassword }),
  login: ({ email, password }) => ({ email, password }),
  verifyEmail: ({ email, code }) => ({ email, code }),
  resendVerification: ({ email }) => ({ email }),
  forgotPassword: ({ email }) => ({ email }),
  // @CONNECT-9  Reset token: here it is sent in the body. Some backends want it in the URL.
  resetPassword: ({ token, password, confirmPassword }) => ({ token, password, confirmPassword }),
};

const run = (name, input, opts = {}) =>
  USE_MOCK ? mockApi[name](input) : callApi(name, { body: payloads[name]?.(input), ...opts });

export const authService = {
  register: (input) => run("register", input),

  async login(input, remember = true) {
    const data = await run("login", input);
    const session = extractSession(data);
    if (!USE_COOKIES && session.token) tokenStore.set(session.token, remember);
    return session;
  },

  verifyEmail: (input) => run("verifyEmail", input),
  resendVerification: (input) => run("resendVerification", input),
  forgotPassword: (input) => run("forgotPassword", input),
  resetPassword: (input) => run("resetPassword", input),

  async me() {
    const data = USE_MOCK ? await mockApi.me() : await callApi("me", { auth: true });
    // @CONNECT-4d  where the user object sits in the "me" response
    return data?.user ?? data;
  },

  async logout() {
    try {
      if (USE_MOCK) await mockApi.logout(); else await callApi("logout", { auth: true });
    } finally {
      tokenStore.clear();
    }
  },

  // @CONNECT-6  Google: send the browser to the backend's Google route.
  // The backend then redirects back to /auth/callback (see pages/AuthCallback.jsx).
  startGoogle() {
    if (USE_MOCK) { window.location.assign("/auth/callback?token=mock-token"); return; }
    window.location.assign(API_BASE_URL + ENDPOINTS.googleStart.path);
  },
};
