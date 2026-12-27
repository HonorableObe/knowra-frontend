import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import GoogleButton from "../components/ui/GoogleButton";
import { useAuth } from "../context/AuthContext";
import { authService, isUnverifiedError } from "../services/authService";
import { AFTER_LOGIN_ROUTE } from "../config/endpoints";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignIn() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.notice; // e.g. "Password updated. Sign in."
  const [form, setForm] = useState({ email: "", password: "" });
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((p) => ({ ...p, [k]: undefined })); // clear that field's error as the user types
  };

  function validate() {
    const e = {};
    if (!form.email.trim()) e.email = "Enter your email address.";
    else if (!EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email address.";
    if (!form.password) e.password = "Enter your password.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;
    setLoading(true);
    try {
      await login({ email: form.email.trim(), password: form.password }, remember);
      navigate(location.state?.from?.pathname || AFTER_LOGIN_ROUTE, { replace: true });
    } catch (err) {
      if (isUnverifiedError(err)) {
        // The verify screen needs the user's id, which only the resend endpoint returns here
        const email = form.email.trim();
        try {
          const { id } = await authService.resendVerification({ email });
          navigate("/verify-email", { state: { email, id } });
        } catch (resendErr) {
          setServerError(resendErr.message);
        }
        return;
      }
      setServerError(err.message);
      setErrors((p) => ({ ...p, ...err.fieldErrors }));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to manage your skills, portfolio, and messages."
      footer={<>New to Knowra? <Link to="/signup">Create an account</Link></>}
    >
      <Alert type="success">{notice}</Alert>
      <Alert>{serverError}</Alert>
      <GoogleButton>Sign in with Google</GoogleButton>
      <div className="divider"><span>or continue with email</span></div>
      <form onSubmit={onSubmit} noValidate>
        <Field label="Email address" type="email" name="email" autoComplete="email" inputMode="email"
          placeholder="tunde@university.edu" value={form.email} onChange={set("email")} error={errors.email} />
        <Field label="Password" type="password" name="password" autoComplete="current-password"
          placeholder="Enter your password" value={form.password} onChange={set("password")} error={errors.password} />
        <div className="row-between">
          <label className="check">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            <span>Remember me</span>
          </label>
          <Link to="/forgot-password" className="link-accent">Forgot password?</Link>
        </div>
        <Button type="submit" block loading={loading}>Sign In</Button>
      </form>
    </AuthLayout>
  );
}
