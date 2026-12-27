import { ArrowRight, Check, Link2, MessageSquare, Pencil, Share2, UserPlus, UserRoundCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import Button from "../ui/Button";
import ImageCover from "../ui/ImageCover";

const monthYear = (d) => {
  if (!d) return "";
  const [y, m] = d.split("-");
  const date = new Date(Number(y), Number(m || 1) - 1, 1);
  return isNaN(date) ? "" : date.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
};

// Used by "My Profile" (isOwner) and the public page (visitors see Connect / Follow / Message)
export default function ProfileView({ profile, isOwner = false }) {
  const [note, setNote] = useState("");
  const shareKey = profile.shareKey || profile.handle;
  const publicUrl = shareKey ? `${window.location.origin}/profile/${shareKey}` : "";
  const [copied, setCopied] = useState(false);

  const comingSoon = (what) => { setNote(`${what} is coming with the Messaging & Connections module.`); setTimeout(() => setNote(""), 3000); };
  async function share() {
    if (!publicUrl) return;
    try { await navigator.clipboard.writeText(publicUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* noop */ }
  }

  const skills = profile.skills || [];
  const hasTitle = profile.headline || profile.institution;

  return (
    <div className="pv">
      <div className="pv-main">
        <section className="pv-head card">
          <ImageCover src={profile.cover} alt="" tone={1} className="pv-cover" />
          <div className="pv-head-body">
            <Avatar src={profile.avatar} name={profile.fullName} size={84} className="pv-avatar" />
            <div className="pv-id">
              <h1>{profile.fullName || "Your name"} {profile.handle && <span className="pv-handle">@{profile.handle}</span>}</h1>
              {hasTitle ? (<>
                <p className="pv-headline">{profile.headline}</p>
                <p className="pv-sub">{profile.institution}</p>
              </>) : <p className="pv-sub">Add a headline and institution so people know who you are.</p>}
              {publicUrl && <p className="pv-link"><Link2 size={12} /> {publicUrl.replace(/^https?:\/\//, "")}</p>}
            </div>
            <div className="pv-actions">
              {isOwner ? (<>
                <Button to="/app/profile/edit" size="sm"><Pencil size={14} /> Edit Profile</Button>
                <Button size="sm" variant="secondary" onClick={share} disabled={!publicUrl}>
                  {copied ? <><Check size={14} /> Link copied</> : <><Share2 size={14} /> Share</>}
                </Button>
              </>) : (<>
                <Button size="sm" onClick={() => comingSoon("Connecting")}><UserPlus size={14} /> Connect</Button>
                <Button size="sm" variant="secondary" onClick={() => comingSoon("Following")}><UserRoundCheck size={14} /> Follow</Button>
                <Button size="sm" variant="secondary" onClick={() => comingSoon("Messaging")}><MessageSquare size={14} /> Message</Button>
                <Button size="sm" variant="secondary" className="pv-share" onClick={share}>
                  {copied ? <Check size={14} /> : <Share2 size={14} />}<span>{copied ? "Copied" : "Share"}</span>
                </Button>
              </>)}
            </div>
          </div>
          {note && <p className="pv-note" role="status">{note}</p>}
          {profile.bio && <p className="pv-bio">{profile.bio}</p>}
        </section>

        <section>
          <div className="pv-section-head">
            <h2>Portfolio Projects</h2>
            {profile.projects.length > 0 && <span className="muted small">{profile.projects.length} featured case {profile.projects.length === 1 ? "study" : "studies"}</span>}
          </div>
          {profile.projects.length === 0 ? (
            <div className="pv-empty card card-pad">
              <p>{isOwner ? "You haven't added any projects yet." : "No projects added yet."}</p>
              {isOwner && <Button to="/app/profile/edit#add-project" size="sm">Add your first project</Button>}
            </div>
          ) : (
            <div className="pv-projects">
              {profile.projects.map((p) => (
                <article key={p.id} className="card pv-project">
                  <ImageCover src={p.cover} alt={p.title} tone={2} className="pv-project-img" />
                  <div className="pv-project-body">
                    {p.date && <span className="mono small muted">{monthYear(p.date)}</span>}
                    <h3>{p.title}</h3>
                    <p className="muted small">{p.description}</p>
                    {p.tech?.length > 0 && <div className="tags">{p.tech.map((t) => <span className="tag" key={t}>{t}</span>)}</div>}
                    {p.url && <a className="pv-case" href={p.url} target="_blank" rel="noopener noreferrer">Open Case Study <ArrowRight size={12} /></a>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="pv-section-head"><h2>Published Teaching &amp; Training</h2></div>
          {(profile.teaching || []).length === 0 ? (
            <div className="pv-empty card card-pad"><p>{isOwner ? "Sessions you publish in the Skills section will show here." : "No published sessions yet."}</p></div>
          ) : profile.teaching.map((t) => (
            <article key={t.id} className="card card-pad pv-teach">
              <div>
                <div className="badges"><span className="badge badge-paid">Paid · {t.price}</span><span className="badge">{t.mode} · {t.slots} slots left</span></div>
                <h3>{t.title}</h3>
                <p className="muted small">{t.level} · {t.location}</p>
              </div>
              <Button size="sm" onClick={() => comingSoon("Booking sessions")}>View Details</Button>
            </article>
          ))}
        </section>
      </div>

      <aside className="pv-side">
        <section className="card card-pad">
          <h3 className="pv-side-title">Skills &amp; Proficiency</h3>
          {skills.length === 0 ? <p className="muted small">{isOwner ? "Skills you add in the Skills section appear here." : "No skills listed yet."}</p> :
            skills.map((s) => (
              <div className="pv-skill" key={s.name}>
                <strong>{s.name}</strong>
                <span className="muted small">{[s.level, s.category, s.years ? `${s.years} ${s.years === 1 ? "yr" : "yrs"}` : ""].filter(Boolean).join(" · ")}</span>
              </div>
            ))}
        </section>
        <section className="card card-pad">
          <h3 className="pv-side-title">Education</h3>
          {profile.education.length === 0 ? (
            profile.institution || profile.course
              ? <div className="pv-skill"><strong>{(profile.institution || "").split("·")[0].trim() || profile.course}</strong>{profile.institution && profile.course && <span className="muted small">{profile.course}</span>}</div>
              : <p className="muted small">{isOwner ? "No education added yet." : "Not listed."}</p>
          ) :
            profile.education.map((e) => (
              <div className="pv-skill" key={e.school + e.degree}>
                <strong>{e.school}</strong>
                <span className="muted small">{e.degree}, {e.period}</span>
              </div>
            ))}
        </section>
        <section className="card card-pad">
          <h3 className="pv-side-title">Certifications &amp; Languages</h3>
          {profile.certifications.map((c) => (
            <div className="pv-skill" key={c.name}><strong>{c.name}</strong><span className="muted small">Issued {c.issued}</span></div>
          ))}
          {profile.languages.length > 0 && <div className="tags">{profile.languages.map((l) => { const t = typeof l === "string" ? l : `${l.name}${l.level ? ` (${l.level})` : ""}`; return <span className="tag" key={t}>{t}</span>; })}</div>}
          {profile.certifications.length === 0 && profile.languages.length === 0 && <p className="muted small">Nothing added yet.</p>}
        </section>
      </aside>
    </div>
  );
}
