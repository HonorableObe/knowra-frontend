// Profile + portfolio data. UI components only talk to this file.
//
//  - Normal mode: real backend (/users endpoints, see config/endpoints.js).
//  - VITE_USE_MOCK=true: everything is kept in this browser (localStorage) so screens can be demoed offline.
//
// WHAT THE BACKEND DOES NOT STORE YET (kept on THIS device only, per user, until he adds the fields):
//   headline, institution, course.   And projects have no date / tech tags; there is no delete-project endpoint.
// @CONNECT-21  Ask him to add: headline, institution, course (profile) and completion date + tags (project), plus DELETE project.
import { API_BASE_URL, USE_MOCK } from "../config/endpoints";
import { callApi } from "./api";

export const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const LEVEL_OUT = { Beginner: "beginner", Intermediate: "intermediate", Advanced: "advance" }; // his spelling: "advance"
const levelIn = (l = "") => { const x = String(l).toLowerCase(); return x.startsWith("adv") ? "Advanced" : x ? x[0].toUpperCase() + x.slice(1) : ""; };

// What this build can do (the edit screen hides what the backend can't do yet)
export const caps = USE_MOCK ? { projectMeta: true, deleteProject: true } : { projectMeta: false, deleteProject: false };

export const EMPTY_PROFILE = {
  id: null, userId: null, shareKey: "", handle: "",
  fullName: "", firstName: "", lastName: "",
  headline: "", institution: "", course: "", bio: "", avatar: null, cover: null,
  skills: [],          // [{ id, name, level, category }]
  languages: [],       // [{ id, name, level }]   (mock samples may use plain strings)
  education: [], certifications: [],
  projects: [],        // [{ id, title, url, description, cover, date?, tech? }]
  teaching: [],
};

export const slugify = (s = "") => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "");
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const pick = (o, ...keys) => { for (const k of keys) if (o?.[k]) return o[k]; return null; };
// Image links may come back as a full URL or as a path on his server; make them usable in <img>
const imgUrl = (u) => {
  if (!u || typeof u !== "string") return null;
  if (/^(https?:|data:|blob:)/i.test(u)) return u;
  try { return new URL(u, API_BASE_URL).href; } catch { return u; }
};

// ---------- images ----------
// Shrinks an image before upload (his server is on Vercel, which rejects requests over ~4.5MB). Returns a File.
export function resizeImage(file, maxSize = 1400) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("No file chosen."));
    if (!/^image\/(png|jpe?g|webp)$/i.test(file.type)) return reject(new Error("Use a PNG or JPG image."));
    if (file.size > 10 * 1024 * 1024) return reject(new Error("Image is larger than 10MB."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Couldn't read that image.")); };
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((blob) => blob ? resolve(new File([blob], (file.name || "image").replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" })) : reject(new Error("Couldn't process that image.")), "image/jpeg", 0.85);
    };
    img.src = url;
  });
}
const fileToDataUrl = (file) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error("Couldn't read that image.")); r.readAsDataURL(file); });

// ---------- device-only extras (live mode) ----------
const extrasKey = (u) => `knowra_extras_${u || "me"}`;
const readExtras = (u) => { try { return JSON.parse(localStorage.getItem(extrasKey(u))) || {}; } catch { return {}; } };
const writeExtras = (u, v) => { try { localStorage.setItem(extrasKey(u), JSON.stringify(v)); } catch { /* noop */ } };

// ---------- live: turn his response into our shape ----------
// @CONNECT-23  His docs say "list of skills/projects/languages" without field names. These guesses cover the usual
// names; check one real /users/profiles/me response and adjust here if something shows up empty.
function normalize(raw, extras = {}) {
  const first = raw.user?.first_name || "", last = raw.user?.last_name || "";
  return {
    ...EMPTY_PROFILE,
    id: raw.id, userId: raw.user?.id ?? null, shareKey: raw.id, handle: "",
    firstName: first, lastName: last, fullName: `${first} ${last}`.trim(),
    headline: extras.headline || "", institution: extras.institution || "", course: extras.course || "",
    bio: raw.bio || "", avatar: imgUrl(pick(raw, "profile_url", "profile_image", "avatar_url", "avatar")), cover: imgUrl(pick(raw, "cover_url", "cover_image", "banner_url", "cover")),
    skills: (raw.skills || []).map((s) => ({ id: s.id, name: s.name, level: levelIn(s.level), category: s.category?.name || s.category_name || (typeof s.category === "string" ? s.category : "") })),
    languages: (raw.languages || []).map((l) => ({ id: l.id, name: l.name, level: levelIn(l.level) })),
    projects: (raw.projects || []).map((p) => ({
      id: p.id, title: p.title, description: p.description || "", url: p.link || "",
      cover: imgUrl(pick(p, "project_url", "image_url", "cover_url", "image", "url", "project_image")),
      date: String(p.created_at || p.createdAt || "").slice(0, 7), tech: [],
    })),
  };
}

// ---------- mock mode (localStorage) ----------
const SAMPLES = {
  amaraokafor: {
    ...EMPTY_PROFILE, id: "sample-amara", shareKey: "amaraokafor",
    fullName: "Amara Okafor", handle: "amaraokafor",
    headline: "Product Designer & Design Systems Mentor",
    institution: "University of Manchester · M.Sc. Human-Computer Interaction · Manchester, UK",
    bio: "I design accessible web and mobile interfaces for early-stage student startups and run small-group design critiques in Manchester. Available for freelance product design and 1-on-1 Figma mentorship.",
    skills: [{ id: "a", name: "UI/UX Design", level: "Expert" }, { id: "b", name: "Figma & Design Systems", level: "Expert" }, { id: "c", name: "User Research", level: "Advanced" }],
    education: [{ school: "University of Manchester", degree: "M.Sc. Human-Computer Interaction", period: "2025 – 2026" }, { school: "Covenant University", degree: "B.Sc. Computer Science", period: "2020 – 2024" }],
    certifications: [{ name: "Google UX Design Certificate", issued: "2024" }],
    languages: ["English (Native)", "Igbo (Native)"],
    projects: [
      { id: "s1", title: "KoboSave Budgeting App", date: "2026-10", tech: ["Figma", "Design System"], description: "End-to-end UX research, design system, and interactive Figma prototype for multi-currency student expense tracking." },
      { id: "s2", title: "CampusLab Research UI", date: "2026-08", tech: ["Accessibility", "UI Architecture"], description: "WCAG AA accessible component library and responsive data tables built for university lab teams." },
    ],
    teaching: [{ id: "t1", title: "Private Graphic & UI/UX Design Training", price: "£20/hr", mode: "Physical", slots: 3, level: "Beginner & Intermediate", location: "Manchester, UK" }],
  },
};
const mkey = (u) => `knowra_profile_${u || "me"}`;
const mread = (u) => { try { return { ...EMPTY_PROFILE, ...(JSON.parse(localStorage.getItem(mkey(u))) || {}) }; } catch { return { ...EMPTY_PROFILE }; } };
const mwrite = (u, p) => { try { localStorage.setItem(mkey(u), JSON.stringify(p)); } catch { throw new Error("Browser storage is full. Try a smaller image."); } return p; };
const MOCK_CATEGORIES = ["Design", "Programming", "Writing", "Languages", "Music", "Business"].map((n) => ({ id: n.toLowerCase(), name: n }));

export const profileService = {
  // -> profile object, or null when the user hasn't created a profile yet
  async getMine(userId) {
    if (USE_MOCK) { await wait(); const p = mread(userId); return { ...p, userId, shareKey: p.handle }; }
    try {
      const res = await callApi("profileMe", { auth: true });
      return normalize(res.data, readExtras(userId));
    } catch (err) { if (err.status === 404) return null; throw err; }
  },

  // The "Create / Save profile" button. values: { fullName, headline, institution, course, bio }
  // files: { avatar?: File, cover?: File }   starter (only when creating): { categoryId, skill, skillLevel, language, languageLevel }
  async saveProfile(userId, { hasProfile, current, values, files = {}, starter = {} }) {
    const fullName = values.fullName.trim();
    if (USE_MOCK) {
      await wait();
      const next = { ...mread(userId), ...values, fullName };
      next.handle = slugify(fullName) || next.handle;
      if (files.avatar) next.avatar = await fileToDataUrl(files.avatar);
      if (files.cover) next.cover = await fileToDataUrl(files.cover);
      return { ...mwrite(userId, next), userId, shareKey: next.handle };
    }

    // 1) profile (bio + images)
    const fd = new FormData();
    if (values.bio?.trim()) fd.append("bio", values.bio.trim());
    if (files.avatar) fd.append("profile", files.avatar);
    if (files.cover) fd.append("cover", files.cover);
    if (hasProfile) {
      if ([...fd.keys()].length) await callApi("updateProfile", { auth: true, form: fd });
    } else {
      // @CONNECT-24  His create endpoint lists skill_* and language_* fields; if the server says they are required, fill the "starter" fields.
      if (starter.skill && starter.categoryId) { fd.append("skill_category", starter.categoryId); fd.append("skill_name", starter.skill); fd.append("skill_level", LEVEL_OUT[starter.skillLevel || "Beginner"]); }
      if (starter.language) { fd.append("language_name", starter.language); fd.append("language_level", LEVEL_OUT[starter.languageLevel || "Beginner"]); }
      await callApi("createProfile", { auth: true, form: fd });
    }
    // 2) name (his /users/info). Only when it changed.
    const [first, ...rest] = fullName.split(/\s+/);
    const last = rest.join(" ");
    if (first && (first !== current.firstName || last !== current.lastName)) {
      const body = { first_name: first }; if (last) body.last_name = last;
      await callApi("updateInfo", { auth: true, body });
    }
    // 3) device-only extras
    writeExtras(userId, { headline: values.headline.trim(), institution: values.institution.trim(), course: values.course.trim() });
    return profileService.getMine(userId);
  },

  // project: { title, url, description, coverFile, tech?, date? }
  async addProject(userId, project) {
    if (USE_MOCK) {
      await wait();
      const p = mread(userId);
      const item = { id: `p${Date.now()}`, title: project.title, url: project.url, description: project.description, tech: project.tech || [], date: project.date, cover: project.coverFile ? await fileToDataUrl(project.coverFile) : null };
      return { ...mwrite(userId, { ...p, projects: [item, ...p.projects] }), userId, shareKey: p.handle };
    }
    const fd = new FormData();
    fd.append("title", project.title);
    if (project.description) fd.append("description", project.description);
    if (project.url) fd.append("link", project.url);
    if (project.coverFile) fd.append("project", project.coverFile);
    await callApi("createProject", { auth: true, form: fd });
    return profileService.getMine(userId);
  },

  // mock only (no delete endpoint yet): see caps.deleteProject
  async deleteProject(userId, id) {
    await wait(150);
    const p = mread(userId);
    return { ...mwrite(userId, { ...p, projects: p.projects.filter((x) => x.id !== id) }), userId, shareKey: p.handle };
  },

  async getCategories() {
    if (USE_MOCK) return MOCK_CATEGORIES;
    const res = await callApi("categories", { auth: true });
    const list = res?.data?.categories || [];
    return list.map((c) => ({ id: c.id, name: c.name || c.title || String(c.id) }));
  },

  // skill: { categoryId, name, level }
  async addSkill(userId, skill) {
    if (USE_MOCK) {
      await wait(); const p = mread(userId);
      const cat = MOCK_CATEGORIES.find((c) => c.id === skill.categoryId)?.name || "";
      return { ...mwrite(userId, { ...p, skills: [...p.skills, { id: `k${Date.now()}`, name: skill.name, level: skill.level, category: cat }] }), userId, shareKey: p.handle };
    }
    await callApi("createSkill", { auth: true, body: { categoryId: skill.categoryId, name: skill.name, level: LEVEL_OUT[skill.level] } });
    return profileService.getMine(userId);
  },

  // language: { name, level }
  async addLanguage(userId, lang) {
    if (USE_MOCK) {
      await wait(); const p = mread(userId);
      return { ...mwrite(userId, { ...p, languages: [...p.languages, { id: `l${Date.now()}`, name: lang.name, level: lang.level }] }), userId, shareKey: p.handle };
    }
    await callApi("createLanguage", { auth: true, body: { name: lang.name, level: LEVEL_OUT[lang.level] } });
    return profileService.getMine(userId);
  },

  // Someone's public page. key = profile id (live) or handle (mock). Returns null if not found.
  async getPublic(key, myUserId) {
    if (USE_MOCK) {
      await wait();
      const k = (key || "").toLowerCase();
      if (SAMPLES[k]) return SAMPLES[k];
      const mine = mread(myUserId);
      return mine.handle && mine.handle === k ? { ...mine, userId: myUserId, shareKey: mine.handle } : null;
    }
    try {
      const res = await callApi("profileById", { auth: true, params: { profileId: key } });
      return normalize(res.data, res.data?.user?.id && res.data.user.id === myUserId ? readExtras(myUserId) : {});
    } catch (err) { if (err.status === 404) return null; throw err; }
  },
};
