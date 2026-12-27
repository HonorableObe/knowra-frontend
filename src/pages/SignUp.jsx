import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import PasswordStrength, { scorePassword } from "../components/auth/PasswordStrength";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import GoogleButton from "../components/ui/GoogleButton";
import { authService } from "../services/authService";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUp() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "" });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((p) => ({ ...p, [k]: undefined })); // clear that field's error as the user types
  };

  function validate() {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "Enter your first name.";
    if (!form.lastName.trim()) e.lastName = "Enter your last name.";
    if (!form.email.trim()) e.email = "Enter your email address.";
    else if (!EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email address.";
    // @CONNECT-3b  Match these rules to the backend's password rules
    if (!form.password) e.password = "Create a password.";
    else if (form.password.length < 8) e.password = "Use at least 8 characters.";
    else if (scorePassword(form.password) < 2) e.password = "Add upper & lowercase letters and a number.";
    if (!form.confirmPassword) e.confirmPassword = "Confirm your password.";
    else if (form.confirmPassword !== form.password) e.confirmPassword = "Passwords don't match.";
    if (!agree) e.agree = "You need to accept the Terms and Community Guidelines.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setServerError("");
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = { ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim() };
      const { id } = await authService.register(payload);
      navigate("/verify-email", { state: { email: payload.email, id } });
    } catch (err) {
      setServerError(err.message);
      setErrors((p) => ({ ...p, ...err.fieldErrors }));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Create your Knowra account"
      subtitle="Open to students and learners across every institution."
      footer={<>Already have an account? <Link to="/signin">Sign In</Link></>}
    >
      <Alert>{serverError}</Alert>
      <GoogleButton>Continue with Google</GoogleButton>
      <div className="divider"><span>or register with email</span></div>
      <form onSubmit={onSubmit} noValidate>
        <div className="grid-2">
          <Field label="First name" name="firstName" autoComplete="given-name" placeholder="Tunde"
            value={form.firstName} onChange={set("firstName")} error={errors.firstName} />
          <Field label="Last name" name="lastName" autoComplete="family-name" placeholder="Adebayo"
            value={form.lastName} onChange={set("lastName")} error={errors.lastName} />
        </div>
        <Field label="Email address" type="email" name="email" autoComplete="email" inputMode="email"
          placeholder="tunde@university.edu" value={form.email} onChange={set("email")} error={errors.email} />
        <Field label="Password" type="password" name="password" autoComplete="new-password"
          placeholder="At least 8 characters" value={form.password} onChange={set("password")} error={errors.password} />
        <PasswordStrength password={form.password} />
        <Field label="Confirm password" type="password" name="confirmPassword" autoComplete="new-password"
          placeholder="Re-enter your password" value={form.confirmPassword} onChange={set("confirmPassword")}
          error={errors.confirmPassword} />
        <label className="check check-top">
          <input type="checkbox" checked={agree} onChange={(e) => { setAgree(e.target.checked); setErrors((p) => ({ ...p, agree: undefined })); }} />
          <span>I agree to Knowra's <Link to="/p/terms" className="link-accent">Terms of Service</Link> and{" "}
            <Link to="/p/community-guidelines" className="link-accent">Community Guidelines</Link>.</span>
        </label>
        {errors.agree && <p className="field-error" role="alert">{errors.agree}</p>}
        <Button type="submit" block loading={loading}>Create Account</Button>
      </form>
    </AuthLayout>
  );
}
