import { Link } from "react-router-dom";
import { footerLinks } from "../../data/landingData";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p className="footer-brand"><span className="logo-mark logo-mark-sm">K</span> Knowra · Everyone knows something.</p>
        <nav aria-label="Footer">
          {footerLinks.map((l) => <Link key={l.label} to={l.to}>{l.label}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
