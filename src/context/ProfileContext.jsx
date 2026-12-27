import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import { EMPTY_PROFILE, profileService } from "../services/profileService";

const ProfileContext = createContext(null);

// Loads the signed-in user's profile once and shares it with every screen in the app area
export function ProfileProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [hasProfile, setHasProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const p = await profileService.getMine(userId);
      setProfile(p || EMPTY_PROFILE); setHasProfile(!!p);
    } catch (err) { setError(err.message || "Couldn't load your profile."); }
    finally { setLoading(false); }
  }, [userId]);
  useEffect(() => { load(); }, [load]);

  // every action returns the fresh profile from the service, which we store
  const apply = (p) => { setProfile(p); setHasProfile(true); return p; };
  const saveProfile = useCallback(async (args) => apply(await profileService.saveProfile(userId, { hasProfile, current: profile, ...args })), [userId, hasProfile, profile]);
  const addProject = useCallback(async (p) => apply(await profileService.addProject(userId, p)), [userId]);
  const removeProject = useCallback(async (id) => apply(await profileService.deleteProject(userId, id)), [userId]);
  const addSkill = useCallback(async (s) => apply(await profileService.addSkill(userId, s)), [userId]);
  const addLanguage = useCallback(async (l) => apply(await profileService.addLanguage(userId, l)), [userId]);

  const value = useMemo(() => ({ profile, hasProfile, loading, error, reload: load, userId, saveProfile, addProject, removeProject, addSkill, addLanguage }),
    [profile, hasProfile, loading, error, load, userId, saveProfile, addProject, removeProject, addSkill, addLanguage]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export const useProfile = () => {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used inside <ProfileProvider>");
  return ctx;
};
