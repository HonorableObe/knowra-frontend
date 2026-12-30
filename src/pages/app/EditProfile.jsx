import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CloudUpload, Trash2 } from "lucide-react";
import { useProfile } from "../../context/ProfileContext";
import Avatar from "../../components/app/Avatar";
import Field from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";
import ImageCover from "../../components/ui/ImageCover";
import { LEVELS, caps, profileService, resizeImage, slugify } from "../../services/profileService";

const URL_RE = /^https?:\/\/[^\s.]+\.[^\s]{2,}$/i;
const monthNow = () => new Date().toISOString().slice(0, 7);

// Turns an ApiError into one readable line (his zod errors come as { field: message })
const errText = (err) => {
  const f = err.fieldErrors && Object.entries(err.fieldErrors);
  return f?.length ? f.map(([k, v]) => `${k}: ${v}`).join(" · ") : err.message;
};

function TextArea({ label, error, ...rest }) {
  return (
    <div className="field">
      <label>{label}</label>
      <div className={`input-wrap ${error ? "has-error" : ""}`}><textarea {...rest} /></div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}
function Select({ label, children, error, ...rest }) {
  return (
    <div className="field">
      <label>{label}</label>
      <div className={`input-wrap ${error ? "has-error" : ""}`}><select className="select" {...rest}>{children}</select></div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export default function EditProfile() {
  const { profile, hasProfile, loading, error: loadError, saveProfile, addProject, removeProject, addSkill, addLanguage } = useProfile();
  const [form, setForm] = useState(null);
  const [files, setFiles] = useState({ avatar: null, cover: null });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [categories, setCategories] = useState([]);
  const [starter, setStarter] = useState({ categoryId: "", skill: "", skillLevel: "Beginner", language: "", languageLevel: "Beginner" });
  const avatarInput = useRef(null);
  const coverInput = useRef(null);

  const [proj, setProj] = useState({ title: "", url: "", tech: "", date: monthNow(), description: "", coverFile: null });
  const [projErr, setProjErr] = useState({});
  const [projBusy, setProjBusy] = useState(false);
  const [projMsg, setProjMsg] = useState({ type: "", text: "" });
  const projCover = useRef(null);

  const [skill, setSkill] = useState({ categoryId: "", name: "", level: "Beginner" });
  const [lang, setLang] = useState({ name: "", level: "Beginner" });
  const [extraMsg, setExtraMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!loading && !form) setForm({ fullName: profile.fullName, headline: profile.headline, institution: profile.institution, course: profile.course, bio: profile.bio });
  }, [loading, profile, form]);
  useEffect(() => { profileService.getCategories().then(setCategories).catch(() => {}); }, []);
  useEffect(() => { if (window.location.hash === "#add-project") document.getElementById("add-project")?.scrollIntoView(); }, [loading]);

  // live previews: the picked (not yet uploaded) image if there is one, otherwise the saved one
  const preview = useMemo(() => ({
    avatar: files.avatar ? URL.createObjectURL(files.avatar) : profile.avatar,
    cover: files.cover ? URL.createObjectURL(files.cover) : profile.cover,
  }), [files.avatar, files.cover, profile.avatar, profile.cover]);

  if (loading || !form) return <Spinner full />;
  if (loadError) return <Alert>{loadError}</Alert>;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function stage(e, field, max) {
    const file = e.target.files?.[0]; e.target.value = "";
    if (!file) return;
    try {
      setFiles((f) => ({ ...f, [field]: null }));
      const small = await resizeImage(file, max);
      setFiles((f) => ({ ...f, [field]: small }));
      setMsg({ type: "success", text: `${field === "avatar" ? "Photo" : "Cover image"} chosen. It is NOT uploaded yet: press "${hasProfile ? "Save Profile Details" : "Create Profile"}" at the bottom of this card.` });
    } catch (err) { setMsg({ type: "error", text: err.message }); }
  }

  async function onSave(ev) {
    ev.preventDefault();
    setMsg({ type: "", text: "" });
    if (!form.fullName.trim()) { setMsg({ type: "error", text: "Your full name is required." }); return; }
    setSaving(true);
    try {
      await saveProfile({ values: form, files, starter });
      setFiles({ avatar: null, cover: null });
      setMsg({ type: "success", text: hasProfile ? "Profile saved." : "Profile created." });
    } catch (err) { setMsg({ type: "error", text: errText(err) }); }
    finally { setSaving(false); }
  }

  async function pickProjectCover(e) {
    const file = e.target.files?.[0]; e.target.value = "";
    if (!file) return;
    try { const coverFile = await resizeImage(file, 1200); setProj((p) => ({ ...p, coverFile })); setProjErr((p) => ({ ...p, cover: undefined })); }
    catch (err) { setProjErr((p) => ({ ...p, cover: err.message })); }
  }

  async function onAddProject(ev) {
    ev.preventDefault();
    setProjMsg({ type: "", text: "" });
    const e = {};
    if (!proj.title.trim()) e.title = "Give your project a title.";
    if (proj.url.trim() && !URL_RE.test(proj.url.trim())) e.url = "Enter a full link starting with https://";
    if (!proj.description.trim()) e.description = "Describe the problem, your role and the outcome.";
    if (!caps.projectMeta && !proj.coverFile) e.cover = "Upload a project image.";
    setProjErr(e);
    if (Object.keys(e).length) return;
    setProjBusy(true);
    try {
      await addProject({
        title: proj.title.trim(), url: proj.url.trim(), description: proj.description.trim(), coverFile: proj.coverFile,
        date: proj.date, tech: proj.tech.split(",").map((t) => t.trim()).filter(Boolean),
      });
      setProj({ title: "", url: "", tech: "", date: monthNow(), description: "", coverFile: null });
      setProjMsg({ type: "success", text: "Project added to your portfolio." });
    } catch (err) { setProjMsg({ type: "error", text: errText(err) }); }
    finally { setProjBusy(false); }
  }

  async function onAddSkill(ev) {
    ev.preventDefault(); setExtraMsg({ type: "", text: "" });
    if (!skill.name.trim() || !skill.categoryId) { setExtraMsg({ type: "error", text: "Choose a category and type the skill name." }); return; }
    try { await addSkill({ ...skill, name: skill.name.trim() }); setSkill({ ...skill, name: "" }); setExtraMsg({ type: "success", text: "Skill added." }); }
    catch (err) { setExtraMsg({ type: "error", text: errText(err) }); }
  }
  async function onAddLanguage(ev) {
    ev.preventDefault(); setExtraMsg({ type: "", text: "" });
    if (!lang.name.trim()) { setExtraMsg({ type: "error", text: "Type the language name." }); return; }
    try { await addLanguage({ ...lang, name: lang.name.trim() }); setLang({ ...lang, name: "" }); setExtraMsg({ type: "success", text: "Language added." }); }
    catch (err) { setExtraMsg({ type: "error", text: errText(err) }); }
  }

  const clear = (k) => setProjErr((p) => ({ ...p, [k]: undefined }));
  const handlePreview = !hasProfile || !caps.projectMeta ? "" : slugify(form.fullName);
  const catOptions = <><option value="">Choose a category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</>;
  const levelOptions = LEVELS.map((l) => <option key={l}>{l}</option>);

  return (
    <div className="edit-page">
      <header className="edit-head">
        <div>
          <h1 className="page-title">{hasProfile ? "Edit Profile & Portfolio" : "Create your profile"}</h1>
          <p className="muted">Keep your public portfolio URL ready to share with peers, clients, and collaborators.</p>
        </div>
        {hasProfile && <Link className="btn btn-secondary btn-sm" to="/app/profile">View Public Profile</Link>}
      </header>

      <section className="card card-pad edit-card">
        <div className="edit-cover">
          <ImageCover src={preview.cover} alt="Cover image preview" tone={1} className="edit-cover-img" />
          <span className="edit-cover-tag">Cover preview</span>
        </div>
        <div className="edit-photo">
          <Avatar src={preview.avatar} name={form.fullName} size={64} />
          <Button type="button" variant="secondary" size="sm" onClick={() => avatarInput.current.click()}>Change Photo</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => coverInput.current.click()}>Update Cover Image</Button>
          <input ref={avatarInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => stage(e, "avatar", 500)} />
          <input ref={coverInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => stage(e, "cover", 1600)} />
        </div>
        <Alert type={msg.type === "success" ? "success" : "error"}>{msg.text}</Alert>
        <form onSubmit={onSave} noValidate>
          <div className="grid-2">
            <Field label="Full name" value={form.fullName} onChange={set("fullName")} autoComplete="name" hint={handlePreview ? `Your link: /profile/${handlePreview}` : undefined} />
            <Field label="Professional headline" value={form.headline} onChange={set("headline")} placeholder="e.g. Backend Engineer & Python Mentor" />
            <Field label="Institution" value={form.institution} onChange={set("institution")} placeholder="e.g. University of Lagos" />
            <Field label="Course & academic level" value={form.course} onChange={set("course")} placeholder="e.g. B.Sc. Computer Science · 400 Level" />
          </div>
          <TextArea label="Biography" rows={4} value={form.bio} onChange={set("bio")} maxLength={500} placeholder="Tell people what you do and what you're looking for." />

          {!hasProfile && (
            <div className="starter">
              <p className="muted small">Optional: add a first skill and a language now (you can add more after creating your profile).</p>
              <div className="grid-2">
                <Select label="Skill category" value={starter.categoryId} onChange={(e) => setStarter({ ...starter, categoryId: e.target.value })}>{catOptions}</Select>
                <Field label="Skill name" value={starter.skill} onChange={(e) => setStarter({ ...starter, skill: e.target.value })} placeholder="e.g. Python" />
                <Select label="Skill level" value={starter.skillLevel} onChange={(e) => setStarter({ ...starter, skillLevel: e.target.value })}>{levelOptions}</Select>
                <span />
                <Field label="Language" value={starter.language} onChange={(e) => setStarter({ ...starter, language: e.target.value })} placeholder="e.g. English" />
                <Select label="Language level" value={starter.languageLevel} onChange={(e) => setStarter({ ...starter, languageLevel: e.target.value })}>{levelOptions}</Select>
              </div>
            </div>
          )}
          <div className="form-end">
            {(files.avatar || files.cover) && <span className="unsaved">Photo / cover not uploaded yet. Press the button →</span>}
            <Button type="submit" size="sm" loading={saving}>{hasProfile ? "Save Profile Details" : "Create Profile"}</Button>
          </div>
        </form>
      </section>

      {hasProfile && (
        <section className="card card-pad edit-card">
          <div className="pv-section-head"><h2>Skills &amp; Languages</h2></div>
          <Alert type={extraMsg.type === "success" ? "success" : "error"}>{extraMsg.text}</Alert>
          {profile.skills.length > 0 && <div className="tags mb">{profile.skills.map((s) => <span className="tag" key={s.id || s.name}>{s.name} · {s.level}</span>)}</div>}
          <form onSubmit={onAddSkill} noValidate className="inline-form">
            <Select label="Category" value={skill.categoryId} onChange={(e) => setSkill({ ...skill, categoryId: e.target.value })}>{catOptions}</Select>
            <Field label="Skill name" value={skill.name} onChange={(e) => setSkill({ ...skill, name: e.target.value })} placeholder="e.g. Figma" />
            <Select label="Level" value={skill.level} onChange={(e) => setSkill({ ...skill, level: e.target.value })}>{levelOptions}</Select>
            <Button type="submit" size="sm" variant="secondary">Add Skill</Button>
          </form>
          {profile.languages.length > 0 && <div className="tags mb">{profile.languages.map((l) => { const t = typeof l === "string" ? l : `${l.name} · ${l.level}`; return <span className="tag" key={t}>{t}</span>; })}</div>}
          <form onSubmit={onAddLanguage} noValidate className="inline-form">
            <Field label="Language" value={lang.name} onChange={(e) => setLang({ ...lang, name: e.target.value })} placeholder="e.g. Yoruba" />
            <Select label="Level" value={lang.level} onChange={(e) => setLang({ ...lang, level: e.target.value })}>{levelOptions}</Select>
            <Button type="submit" size="sm" variant="secondary">Add Language</Button>
          </form>
        </section>
      )}

      <section className="card card-pad edit-card" id="add-project">
        <div className="pv-section-head"><h2>Add Portfolio Project</h2><span className="muted small">Showcases your completed work</span></div>
        {!hasProfile && <p className="muted small">Create your profile first, then you can add projects.</p>}
        <Alert type={projMsg.type === "success" ? "success" : "error"}>{projMsg.text}</Alert>
        <fieldset disabled={!hasProfile} className="plain">
          <form onSubmit={onAddProject} noValidate>
            <div className="grid-2">
              <Field label="Project title" value={proj.title} onChange={(e) => { setProj({ ...proj, title: e.target.value }); clear("title"); }} error={projErr.title} placeholder="e.g. CampusTransit Real-Time API" />
              <Field label="External project URL" value={proj.url} onChange={(e) => { setProj({ ...proj, url: e.target.value }); clear("url"); }} error={projErr.url} placeholder="https://github.com/tunde/campustransit" inputMode="url" />
              {caps.projectMeta && <>
                <Field label="Skills or technologies used" value={proj.tech} onChange={(e) => setProj({ ...proj, tech: e.target.value })} placeholder="Python, FastAPI, PostgreSQL" hint="Separate with commas" />
                <Field label="Completion date" type="month" value={proj.date} onChange={(e) => setProj({ ...proj, date: e.target.value })} max={monthNow()} />
              </>}
            </div>
            <TextArea label="Project description" rows={4} value={proj.description} onChange={(e) => { setProj({ ...proj, description: e.target.value }); clear("description"); }} error={projErr.description} placeholder="Describe the problem, your role, and the outcome…" />
            <button type="button" className="dropzone" onClick={() => projCover.current.click()}>
              {proj.coverFile ? <img src={URL.createObjectURL(proj.coverFile)} alt="Project cover preview" /> : <CloudUpload size={22} />}
              <strong>{proj.coverFile ? "Change cover image" : "Upload cover image & gallery screenshots"}</strong>
              <span className="muted small">PNG or JPG (16:9 recommended)</span>
            </button>
            {projErr.cover && <p className="field-error" role="alert">{projErr.cover}</p>}
            <input ref={projCover} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={pickProjectCover} />
            <div className="form-end"><Button type="submit" size="sm" loading={projBusy}>Add Project to Portfolio</Button></div>
          </form>
        </fieldset>
      </section>

      {caps.deleteProject && profile.projects.length > 0 && (
        <section className="card card-pad edit-card">
          <div className="pv-section-head"><h2>Your projects</h2></div>
          {profile.projects.map((p) => (
            <div className="proj-row" key={p.id}>
              <div><strong>{p.title}</strong><div className="muted small">{p.tech?.join(" · ")}</div></div>
              <button className="icon-btn" aria-label={`Delete ${p.title}`} onClick={() => removeProject(p.id)}><Trash2 size={16} /></button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
