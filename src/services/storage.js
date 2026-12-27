// The ACCESS token lives only in memory (a variable). It is never written to the browser's storage.
// The REFRESH token is an httpOnly cookie: the browser and the backend handle it, our code never sees it.
// "knowra_session" is a harmless hint ("this browser had a login") so we only try to restore a session
// for people who were signed in, instead of calling the backend for every visitor.
let accessToken = null;
const HINT_KEY = "knowra_session";

// Clean up the old keys saved by the earlier version of the site
try { ["knowra_token", "knowra_refresh", "knowra_user"].forEach((k) => { localStorage.removeItem(k); sessionStorage.removeItem(k); }); } catch { /* noop */ }

export const tokenStore = {
  get: () => accessToken,
  set: (token) => { accessToken = token || null; },
  clear: () => { accessToken = null; },
};

export const sessionHint = {
  has() { try { return localStorage.getItem(HINT_KEY) === "1"; } catch { return false; } },
  set() { try { localStorage.setItem(HINT_KEY, "1"); } catch { /* noop */ } },
  clear() { try { localStorage.removeItem(HINT_KEY); } catch { /* noop */ } },
};
