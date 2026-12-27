import { Link, Navigate } from "react-router-dom";
import Spinner from "../../components/ui/Spinner";
import { useProfile } from "../../context/ProfileContext";

// PLACEHOLDER home feed (built in a later milestone). For now: a welcome + a profile-completion nudge.
export default function Home() {
  const { profile, hasProfile, loading, error } = useProfile();
  // New user with no profile yet: go straight to the create-profile form
  if (loading) return <Spinner full />;
  if (!hasProfile && !error) return <Navigate to="/app/profile/edit" replace />;
  const steps = [
    { label: "Create your profile", done: hasProfile },
    { label: "Add your headline, institution and course", done: !!(profile.headline && profile.institution && profile.course) },
    { label: "Add a skill", done: profile.skills.length > 0 },
    { label: "Write a short bio", done: !!profile.bio },
    { label: "Upload a profile photo", done: !!profile.avatar },
    { label: "Add a portfolio project", done: profile.projects.length > 0 },
  ];
  const done = steps.filter((s) => s.done).length;
  const first = (profile.firstName || profile.fullName.split(" ")[0] || "");
  return (
    <div className="page-narrow">
      <h1 className="page-title">{first ? `Welcome, ${first} 👋` : "Welcome to Knowra 👋"}</h1>
      <p className="muted">Your home feed comes in a later milestone. Start by finishing your profile.</p>
      <section className="card card-pad mt">
        <div className="pv-section-head"><h2>Complete your profile</h2><span className="muted small">{done}/{steps.length}</span></div>
        <div className="progress" aria-hidden><span style={{ width: `${(done / steps.length) * 100}%` }} /></div>
        <ul className="todo">
          {steps.map((s) => <li key={s.label} className={s.done ? "done" : ""}>{s.label}</li>)}
        </ul>
        <Link className="btn btn-primary btn-sm" to="/app/profile/edit">{hasProfile ? "Edit profile" : "Create your profile"}</Link>
      </section>
    </div>
  );
}
