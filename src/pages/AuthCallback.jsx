import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import Spinner from "../components/ui/Spinner";
import Alert from "../components/ui/Alert";
import { useAuth } from "../context/AuthContext";
import { AFTER_LOGIN_ROUTE, USE_COOKIES } from "../config/endpoints";

// @CONNECT-6b  Google sign-in lands here after the backend finishes the Google flow.
// Assumption: the backend redirects to  /auth/callback?token=<jwt>  (or sets a cookie
// and redirects with no token). Change the query name or logic to match the backend.
export default function AuthCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const [error, setError] = useState("");
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const token = params.get("token");
    const failure = params.get("error");
    if (failure) { setError(failure); return; }
    (async () => {
      try {
        if (!token && !USE_COOKIES) throw new Error("Google sign-in didn't return a session. Please try again.");
        await loginWithToken(token);
        navigate(AFTER_LOGIN_ROUTE, { replace: true });
      } catch (err) {
        setError(err.message || "Google sign-in failed. Please try again.");
      }
    })();
  }, [params, navigate, loginWithToken]);

  return (
    <AuthLayout title="Signing you in…" footer={error ? <Link to="/signin">Back to sign in</Link> : null}>
      {error ? <Alert>{error}</Alert> : <div className="center"><Spinner size={24} /></div>}
    </AuthLayout>
  );
}
