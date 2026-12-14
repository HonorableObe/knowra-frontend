import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { KeyRound } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import PasswordStrength, { scorePassword } from "../components/auth/PasswordStrength";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { authService } from "../services/authService";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // @CONNECT-9b  The reset link in the email must point to  <frontend>/reset-password?token=...
  // If the backend uses a different query name (e.g. ?code=), change it here.
  const token = params.get("token") || "";

  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((p) => ({ ...p, [k]: undefined })); // clear that field's error as the user types
  };

  if (!token) {
    return (
      <AuthLayout icon={<KeyRound size={20} />} title="Reset link invalid"
        subtitle="This password reset link is missing or incomplete. Request a new one."
        footer={<Link to="/signin">Back to sign in</Link>}>
        <Button to="/forgot-password" block>Request a new link</Button>
      </AuthLayout>
    );
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setServerError("");
    const e = {};
    if (!form.password) e.password = "Create a new password.";
    else if (form.password.length < 8) e.password = "Use at least 8 characters.";
    else if (scorePassword(form.password) < 2) e.password = "Add upper & lowercase letters and a number.";
    if (form.confirmPassword !== form.password) e.confirmPassword = "Passwords don't match.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      await authService.resetPassword({ token, ...form });
      navigate("/signin", { replace: true, state: { notice: "Password updated. Sign in with your new password." } });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout icon={<KeyRound size={20} />} title="Set a new password"
      subtitle="Choose a strong password you haven't used before."
      footer={<Link to="/signin">Back to sign in</Link>}>
      <Alert>{serverError}</Alert>
      <form onSubmit={onSubmit} noValidate>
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
