import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound, MailCheck } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { authService } from "../services/authService";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(ev) {
    ev.preventDefault();
    setError(""); setFieldError("");
    if (!EMAIL_RE.test(email.trim())) { setFieldError("Enter a valid email address."); return; }
    setLoading(true);
    try {
      await authService.forgotPassword({ email: email.trim() });
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <AuthLayout icon={<MailCheck size={20} />} title="Check your email"
        subtitle={<>If an account exists for <strong>{email.trim()}</strong>, we've sent instructions to reset your password.</>}
        footer={<Link to="/signin">Back to sign in</Link>}>
        <Button variant="secondary" block onClick={() => setSent(false)}>Try a different email</Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={<KeyRound size={20} />} title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it."
      footer={<Link to="/signin">Back to sign in</Link>}>
      <Alert>{error}</Alert>
      <form onSubmit={onSubmit} noValidate>
        <Field label="Email address" type="email" name="email" autoComplete="email" inputMode="email"
          placeholder="tunde@university.edu" value={email} onChange={(e) => setEmail(e.target.value)} error={fieldError} />
        <Button type="submit" block loading={loading}>Send reset link</Button>
      </form>
    </AuthLayout>
  );
}
