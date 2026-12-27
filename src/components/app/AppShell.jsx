import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Bell, GraduationCap, Home, LogOut, MessageSquare, Plus, Settings, Sparkles, UserCircle, Users } from "lucide-react";
import Logo from "../ui/Logo";
import Avatar from "./Avatar";
import { ProfileProvider, useProfile } from "../../context/ProfileContext";
import { useAuth } from "../../context/AuthContext";

const NAV = [
  { to: "/app", label: "Home", icon: Home, end: true },
  { to: "/app/skills", label: "Skills", icon: GraduationCap },
  { to: "/app/discover", label: "Discover People", short: "Discover", icon: Users },
  { to: "/app/messages", label: "Messages", icon: MessageSquare },
  { to: "/app/notifications", label: "Notifications", icon: Bell, desktopOnly: true },
  { to: "/app/assistant", label: "AI Assistant", icon: Sparkles, desktopOnly: true },
  { to: "/app/profile", label: "My Profile", short: "Profile", icon: UserCircle },
  { to: "/app/settings", label: "Settings", icon: Settings, desktopOnly: true },
];

function Shell() {
  const { profile } = useProfile();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => { await logout(); navigate("/", { replace: true }); };

  return (
    <div className="app-theme app-shell" data-theme="light">
      <aside className="sidebar">
        <Logo />
        <NavLink to="/app/create-post" className="btn btn-primary btn-block side-cta"><Plus size={14} /> Create Post</NavLink>
        <nav className="side-nav" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}>
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="side-user">
          <Avatar src={profile.avatar} name={profile.fullName} size={30} />
          <div className="side-user-text">
            <strong>{profile.fullName || "Your name"}</strong>
            <span>{profile.institution ? profile.institution.split("·")[0].trim() : "Add your institution"}</span>
          </div>
          <button className="icon-btn" onClick={signOut} aria-label="Log out" title="Log out"><LogOut size={16} /></button>
        </div>
      </aside>

      <header className="mobile-top">
        <Logo />
        <button className="icon-btn" onClick={signOut} aria-label="Log out"><LogOut size={18} /></button>
      </header>

      <main className="app-main"><Outlet /></main>

      <nav className="bottom-nav" aria-label="Main">
        {NAV.filter((n) => !n.desktopOnly).map(({ to, label, short, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `bottom-link ${isActive ? "active" : ""}`}>
            <Icon size={20} /> <span>{short || label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default function AppShell() {
  return <ProfileProvider><Shell /></ProfileProvider>;
}
