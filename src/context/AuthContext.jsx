import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService";
import { tokenStore } from "../services/storage";
import { USE_COOKIES } from "../config/endpoints";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true); // checking for an existing session

  // On first load, restore the session if there is one
  useEffect(() => {
    let cancelled = false;
    async function restore() {
      const hasToken = USE_COOKIES || !!tokenStore.get();
      if (!hasToken) { setBooting(false); return; }
      try {
        const me = await authService.me();
        if (!cancelled) setUser(me);
      } catch {
        tokenStore.clear(); // token invalid/expired
      } finally {
        if (!cancelled) setBooting(false);
      }
    }
    restore();
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async (credentials, remember) => {
    const session = await authService.login(credentials, remember);
    setUser(session.user || {});
    return session.user;
  }, []);

  // Used after email verification: the backend already returned tokens, so the user is signed in
  const applySession = useCallback((sessionUser) => setUser(sessionUser || {}), []);

  // Used by the Google callback page after the token arrives
  const loginWithToken = useCallback(async (token) => {
    tokenStore.set(token, true);
    const me = await authService.me();
    setUser(me || {});
    return me;
  }, []);

  const logout = useCallback(async () => {
    try { await authService.logout(); } catch { /* clear locally anyway */ }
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