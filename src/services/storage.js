// Tiny wrapper around localStorage for the auth token (used when VITE_USE_COOKIES=false).
// @CONNECT-4b  If the backend uses httpOnly cookies, none of this is used.
const TOKEN_KEY = "knowra_token";

export const tokenStore = {
  get() {
    try { return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(token, remember = true) {
    try {
      (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
    } catch { /* storage unavailable */ }
  },
  clear() {
    try { localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY); } catch { /* noop */ }
  },
};
