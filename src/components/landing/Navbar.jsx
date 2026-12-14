import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import Logo from "../ui/Logo";
import Button from "../ui/Button";
import { navLinks } from "../../data/landingData";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  // close the drawer on Escape and lock scroll while open
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo />
        <nav className="nav-links" aria-label="Primary">
          {navLinks.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
        <div className="nav-actions">
          <Button to="/signin" variant="ghost" size="sm">Sign In</Button>
          <Button to="/signup" size="sm">Create Profile</Button>
        </div>
        <button className="nav-toggle" onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="nav-drawer" onClick={() => setOpen(false)}>
          <nav className="container" aria-label="Mobile" onClick={(e) => e.stopPropagation()}>
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
            ))}
            <div className="nav-drawer-actions">
              <Button to="/signin" variant="secondary" block>Sign In</Button>
              <Button to="/signup" block>Create Profile</Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
