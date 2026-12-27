import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { authService } from "../services/authService";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Step 1 of 3: send a one-time code to the user's email, then go to the "enter code" screen
export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(ev) {
    ev.preventDefault();
    setError(""); setFieldError("");
    const clean = email.trim();
    if (!EMAIL_RE.test(clean)) { setFieldError("Enter a valid email address."); return; }
    setLoading(true);
    try {
      await authService.forgotPassword({ email: clean });
      navigate("/reset-password", { state: { email: clean } });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout icon={<KeyRound size={20} />} title="Forgot your password?"
      subtitle="Enter your email and we'll send you a 6-digit code to reset it."
      footer={<Link to="/signin">Back to sign in</Link>}>
      <Alert>{error}</Alert>
      <form onSubmit={onSubmit} noValidate>
        <Field label="Email address" type="email" name="email" autoComplete="email" inputMode="email"
          placeholder="tunde@university.edu" value={email}
          onChange={(e) => { setEmail(e.target.value); setFieldError(""); }} error={fieldError} />
        <Button type="submit" block loading={loading}>Send code</Button>
      </form>
    </AuthLayout>
  );
}
