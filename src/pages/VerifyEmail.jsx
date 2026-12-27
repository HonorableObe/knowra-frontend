import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { MailCheck } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { authService } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import { AFTER_LOGIN_ROUTE } from "../config/endpoints";

// @CONNECT-7  The design uses a 6-digit code. If the backend sends a verification
// LINK instead, replace the code boxes with a page that reads the token from the URL.
const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = location.state?.email || params.get("email") || "";
  const { applySession } = useAuth();
  // His verify endpoint needs the user id (returned by sign-up or by "resend code")
  const [userId, setUserId] = useState(location.state?.id || params.get("id") || "");

  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(""));
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const refs = useRef([]);

  useEffect(() => { refs.current[0]?.focus(); }, []);
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!email) return <Navigate to="/signup" replace />;

  const code = digits.join("");

  function onChange(i, value) {
    const v = value.replace(/\D/g, "");
    if (!v) { setDigits((d) => d.map((x, idx) => (idx === i ? "" : x))); return; }
    setDigits((d) => {
      const next = [...d];
      v.slice(0, CODE_LENGTH - i).split("").forEach((ch, k) => { next[i + k] = ch; });
      return next;
    });
    refs.current[Math.min(i + v.length, CODE_LENGTH - 1)]?.focus();
  }

  function onKeyDown(i, e) {
    if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < CODE_LENGTH - 1) refs.current[i + 1]?.focus();
  }

  function onPaste(e) {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, CODE_LENGTH);
    if (!text) return;
    e.preventDefault();
    setDigits(Array.from({ length: CODE_LENGTH }, (_, i) => text[i] || ""));
    refs.current[Math.min(text.length, CODE_LENGTH - 1)]?.focus();
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setError(""); setInfo("");
    if (code.length < CODE_LENGTH) { setError(`Enter the ${CODE_LENGTH}-digit code.`); return; }
    if (!userId && !email) { setError("Tap “Resend code” first to get a new code."); return; }
    setLoading(true);
    try {
      // His response includes the tokens, so a verified user is signed in straight away
      const session = await authService.verifyEmail({ id: userId, email, code });
      applySession(session.user);
      navigate(AFTER_LOGIN_ROUTE, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setError(""); setInfo("");
    try {
      const { id } = await authService.resendVerification({ email });
      if (id) setUserId(id);
      setInfo("A new code has been sent.");
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AuthLayout
      icon={<MailCheck size={20} />}
      title="Verify your email"
      subtitle={<>We sent a {CODE_LENGTH}-digit code to <strong>{email}</strong>.</>}
      footer={<><Link to="/signup">Use a different email</Link></>}
    >
      <Alert>{error}</Alert>
      <Alert type="success">{info}</Alert>
      <form onSubmit={onSubmit}>
        <div className="otp" onPaste={onPaste}>
          {digits.map((d, i) => (
            <input key={i} ref={(el) => (refs.current[i] = el)} value={d} inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={CODE_LENGTH}
              aria-label={`Digit ${i + 1}`} onChange={(e) => onChange(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)} onFocus={(e) => e.target.select()} />
          ))}
        </div>
        <Button type="submit" block loading={loading}>Verify Email Address</Button>
      </form>
      <p className="center muted small mt">
        Didn't receive the code?{" "}
        {cooldown > 0
          ? <span className="mono">Resend in {cooldown}s</span>
          : <button type="button" className="link-btn" onClick={resend}>Resend code</button>}
      </p>
    </AuthLayout>
  );
}
