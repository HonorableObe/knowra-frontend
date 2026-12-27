import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService";
import { sessionHint, tokenStore } from "../services/storage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true); // checking for an existing session

  // On first load: if this browser had a login, ask the backend (using the httpOnly cookie) for a new access token
  useEffect(() => {
    let cancelled = false;
    async function restore() {
      if (!sessionHint.has()) { setBooting(false); return; }
      try {
        const restored = await authService.restoreSession();
        if (!cancelled) setUser(restored);
      } catch (err) {
        if (err.status) { sessionHint.clear(); tokenStore.clear(); } // the server said the session is over
      } finally {
        if (!cancelled) setBooting(false);
      }
    }
    restore();
    return () => { cancelled = true; };
  }, []);

  // "Remember me" is now decided by the backend's cookie lifetime, so the checkbox value is not used.
  const login = useCallback(async (credentials) => {
    const session = await authService.login(credentials);
    setUser(session.user || {});
    return session.user;
  }, []);

  // Used after email verification: the backend already returned the access token, so the user is signed in
  const applySession = useCallback((sessionUser) => setUser(sessionUser || {}), []);

  // Used by the Google callback page after the token arrives (Google is not documented yet)
  const loginWithToken = useCallback(async (token) => {
    tokenStore.set(token);
    sessionHint.set();
    setUser({});
    return {};
  }, []);

  const logout = useCallback(async () => {
    try { await authService.logout(); } catch { /* cleared locally anyway */ }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, booting, isAuthenticated: !!user, login, applySession, loginWithToken, logout }),
    [user, booting, login, applySession, loginWithToken, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
