import { Link } from "react-router-dom";

export default function Logo({ size = "md" }) {
  return (
    <Link to="/" className={`logo logo-${size}`} aria-label="Knowra home">
      <span className="logo-mark">K</span>
      <span className="logo-word">Knowra</span>
    </Link>
  );
}
