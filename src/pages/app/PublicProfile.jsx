import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { USE_MOCK } from "../../config/endpoints";
import Logo from "../../components/ui/Logo";
import Spinner from "../../components/ui/Spinner";
import Alert from "../../components/ui/Alert";
import ProfileView from "../../components/app/ProfileView";
import { useAuth } from "../../context/AuthContext";
import { profileService } from "../../services/profileService";

// /profile/<id>  — the backend only returns a profile to signed-in users, so visitors are asked to sign in first
export default function PublicProfile() {
  const { handle: key } = useParams();
  const location = useLocation();
  const { user, isAuthenticated, booting } = useAuth();
  const [profile, setProfile] = useState(undefined); // undefined = loading, null = not found
  const [error, setError] = useState("");
  const blocked = !USE_MOCK && !booting && !isAuthenticated;

  useEffect(() => {
    if (booting || blocked) return;
    let cancelled = false;
    setProfile(undefined); setError("");
    profileService.getPublic(key, user?.id)
      .then((p) => { if (!cancelled) setProfile(p); })
      .catch((err) => { if (!cancelled) { setError(err.message); setProfile(null); } });
    return () => { cancelled = true; };
  }, [key, user?.id, booting, blocked]);

  const isOwner = !!profile?.userId && profile.userId === user?.id;

  return (
    <div className="app-theme public-page" data-theme="light">
      <header className="public-top">
        <Logo />
        {isAuthenticated
          ? <Link className="btn btn-secondary btn-sm" to="/app">Open app</Link>
          : <Link className="btn btn-primary btn-sm" to="/signup">Join Knowra</Link>}
      </header>
      <main className="public-main">
        {booting ? <Spinner full /> : blocked ? (
          <div className="page-narrow center-col">
            <h1 className="page-title">Sign in to view this profile</h1>
            <p className="muted">Knowra profiles are visible to signed-in members.</p>
            <div className="badges">
              <Link className="btn btn-primary btn-sm" to="/signin" state={{ from: location }}>Sign in</Link>
              <Link className="btn btn-secondary btn-sm" to="/signup">Create account</Link>
            </div>
          </div>
        ) : profile === undefined ? <Spinner full /> :
          profile === null ? (
            <div className="page-narrow center-col">
              <h1 className="page-title">Profile not found</h1>
              <Alert>{error}</Alert>
              <p className="muted">There's no Knowra profile at this address.</p>
              <Link className="btn btn-primary btn-sm" to="/">Back to Knowra</Link>
            </div>
          ) : <ProfileView profile={profile} isOwner={isOwner} />}
      </main>
    </div>
  );
}
