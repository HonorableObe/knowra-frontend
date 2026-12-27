import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { KeyRound, MailCheck } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import OtpInput from "../components/auth/OtpInput";
import PasswordStrength, { scorePassword } from "../components/auth/PasswordStrength";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { authService } from "../services/authService";

const CODE_LENGTH = 6;
const RESEND_SECONDS = 30;

// Steps 2 and 3 of the password reset:
//   "code"     -> the user types the 6-digit code from their email  (POST /auth/password/verify -> reset token)
//   "password" -> the user chooses a new password                   (PATCH /auth/password/reset)
export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || "";

  const [step, setStep] = useState("code");
  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(""));
  const [token, setToken] = useState("");
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // Opened directly (no email known): start from the beginning
  if (!email) return <Navigate to="/forgot-password" replace />;

  async function submitCode(ev) {
    ev.preventDefault();
    setError(""); setInfo("");
    const code = digits.join("");
    if (code.length < CODE_LENGTH) { setError(`Enter the ${CODE_LENGTH}-digit code.`); return; }
    setLoading(true);
    try {
      const res = await authService.verifyResetOtp({ email, code });
      if (!res.token) throw new Error("Something went wrong. Please request a new code.");
      setToken(res.token);
      setStep("password");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setError(""); setInfo("");
    try {
      await authService.forgotPassword({ email });
      setInfo("A new code has been sent.");
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      setError(err.message);
    }
  }

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };

  async function submitPassword(ev) {
    ev.preventDefault();
    setError("");
    const e = {};
    if (!form.password) e.password = "Create a new password.";
    else if (form.password.length < 8) e.password = "Use at least 8 characters.";
    else if (scorePassword(form.password) < 2) e.password = "Add upper & lowercase letters and a number.";
    if (form.confirmPassword !== form.password) e.confirmPassword = "Passwords don't match.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      await authService.resetPassword({ token, password: form.password });
      navigate("/signin", { replace: true, state: { notice: "Password updated. Sign in with your new password." } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (step === "password") {
    return (
      <AuthLayout icon={<KeyRound size={20} />} title="Set a new password"
        subtitle="Choose a strong password you haven't used before."
        footer={<Link to="/signin">Back to sign in</Link>}>
        <Alert>{error}</Alert>
        <form onSubmit={submitPassword} noValidate>
          <Field label="New password" type="password" name="password" autoComplete="new-password"
            value={form.password} onChange={set("password")} error={errors.password} />
          <PasswordStrength password={form.password} />
          <Field label="Confirm new password" type="password" name="confirmPassword" autoComplete="new-password"
            value={form.confirmPassword} onChange={set("confirmPassword")} error={errors.confirmPassword} />
          <Button type="submit" block loading={loading}>Update password</Button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={<MailCheck size={20} />} title="Enter the code"
      subtitle={<>We sent a {CODE_LENGTH}-digit code to <strong>{email}</strong>.</>}
      footer={<Link to="/forgot-password">Use a different email</Link>}>
      <Alert>{error}</Alert>
      <Alert type="success">{info}</Alert>
      <form onSubmit={submitCode}>
        <OtpInput digits={digits} onChange={setDigits} length={CODE_LENGTH} />
        <Button type="submit" block loading={loading}>Verify code</Button>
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
