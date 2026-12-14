// Small wrapper around localStorage / sessionStorage for the login data.
// "Remember me" ticked  -> localStorage (stays after closing the browser)
// "Remember me" cleared -> sessionStorage (gone when the tab closes)
const TOKEN_KEY = "knowra_token";     // access token
const REFRESH_KEY = "knowra_refresh"; // refresh token (saved for later; no refresh endpoint is documented yet)
const USER_KEY = "knowra_user";       // { id } saved from the login response

const read = (key) => {
  try { return localStorage.getItem(key) || sessionStorage.getItem(key); } catch { return null; }
};
const write = (key, value, remember) => {
  try { (remember ? localStorage : sessionStorage).setItem(key, value); } catch { /* storage unavailable */ }
};

export const tokenStore = {
  get: () => read(TOKEN_KEY),
  getRefresh: () => read(REFRESH_KEY),
  set(token, remember = true, refresh = null) {
    write(TOKEN_KEY, token, remember);
    if (refresh) write(REFRESH_KEY, refresh, remember);
  },
  clear() {
    try {
      [TOKEN_KEY, REFRESH_KEY, USER_KEY].forEach((k) => { localStorage.removeItem(k); sessionStorage.removeItem(k); });
    } catch { /* noop */ }
  },
};

export const userStore = {
  get() { try { return JSON.parse(read(USER_KEY) || "null"); } catch { return null; } },
  set(user, remember = true) { if (user) write(USER_KEY, JSON.stringify(user), remember); },
};