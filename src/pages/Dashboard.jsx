import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/ui/Logo";
import Button from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";

// PLACEHOLDER authenticated entry point. The real dashboard/home feed is Phase 4.
export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const name = user?.firstName || user?.first_name || user?.name || "";

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <Logo />
        <section className="auth-card">
          <header className="auth-head">
            <h1>{name ? `Welcome, ${name} 👋` : "Welcome 👋"}</h1>
            <p>You're signed in. The dashboard comes in the next milestone.</p>
          </header>
          <Button variant="secondary" block onClick={async () => { await logout(); navigate("/", { replace: true }); }}>
            <LogOut size={16} /> Log out
          </Button>
        </section>
      </div>
    </main>
  );
}