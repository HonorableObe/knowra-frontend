// score 0-3 -> 3 bars like the design ("Strong password")
export function scorePassword(pw) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw) && /\d/.test(pw)) s++;
  if (pw.length >= 12 || /[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const LABELS = ["", "Weak password", "Good password", "Strong password"];

export default function PasswordStrength({ password }) {
  const score = scorePassword(password);
  if (!password) return null;
  return (
    <div className={`strength strength-${score}`} aria-live="polite">
      <div className="strength-bars">{[1, 2, 3].map((n) => <span key={n} className={n <= score ? "on" : ""} />)}</div>
      <span className="strength-label">{LABELS[score] || LABELS[1]}</span>
    </div>
  );
}
