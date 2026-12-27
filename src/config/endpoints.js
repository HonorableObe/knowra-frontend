// ============================================================================
// BACKEND CONNECTION SETTINGS — the ONE file to edit when the API changes
// Source: the backend engineer's API documentation (Knowra API Documentation)
// ============================================================================

// @CONNECT-1  Base URL. Dev host: http://127.0.0.1:8000/api/v1
// Set VITE_API_BASE_URL in .env (local) or in Vercel (live).
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1").replace(/\/$/, "");
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
// No longer used (the refresh token is now an httpOnly cookie). Kept so AuthCallback.jsx keeps working.
export const USE_COOKIES = false;

// @CONNECT-2  Endpoints. All paths below are from his documentation (prefix /auth).
// Entries marked NOT IN DOCS are guesses. null = does not exist.
export const ENDPOINTS = {
  register:           { method: "POST",  path: "/auth/signup" },
  verifyEmail:        { method: "PATCH", path: "/auth/verify" },
  resendVerification: { method: "PATCH", path: "/auth/email/resend" },
  login:              { method: "POST",  path: "/auth/signin" },
  refresh:            { method: "POST",  path: "/auth/refresh" },          // uses the httpOnly cookie, no body
  logout:             { method: "POST",  path: "/auth/signout" },          // needs Authorization: Bearer
  forgotPassword:     { method: "POST",  path: "/auth/password/request" },  // step 1: sends an OTP to the email
  verifyResetOtp:     { method: "POST",  path: "/auth/password/verify" },   // step 2: OTP -> reset token
  resetPassword:      { method: "PATCH", path: "/auth/password/reset" },    // step 3: token + new password
  changePassword:     { method: "PATCH", path: "/auth/password/change" },   // for Settings later (Bearer)
  me:                 null,                                                 // NOT IN DOCS (the name comes from profileMe)

  // ---- Profiles (prefix /users). Send FormData for the ones marked [form] ----
  createProfile:   { method: "POST",  path: "/users/profile" },                 // [form] bio, profile, cover, skill_*, language_*
  updateProfile:   { method: "PATCH", path: "/users/profile" },                 // [form] bio, profile, cover (all optional)
  profileMe:       { method: "GET",   path: "/users/profiles/me" },
  profileById:     { method: "GET",   path: "/users/profiles/:profileId" },
  categories:      { method: "GET",   path: "/users/categories" },
  createSkill:     { method: "POST",  path: "/users/skill" },                   // { categoryId, name, level }
  updateSkill:     { method: "PATCH", path: "/users/skills/:skillId" },
  createLanguage:  { method: "POST",  path: "/users/language" },                // { name, level }
  updateLanguage:  { method: "PATCH", path: "/users/languages/:languageId" },
  createProject:   { method: "POST",  path: "/users/project" },                 // [form] project(image), title, description, link
  updateProject:   { method: "PATCH", path: "/users/projects/:projectId" },     // [form]
  myProjects:      { method: "GET",   path: "/users/projects" },                // ?page=1&limit=20
  userProjects:    { method: "GET",   path: "/users/projects/:profileId" },
  updateInfo:      { method: "PATCH", path: "/users/info" },                    // { first_name, last_name }
  googleStart:        { method: "GET",   path: "/auth/google" },            // NOT IN DOCS (guess)
};

// Where users land after a successful sign-in (protected area, built in the next phase)
export const AFTER_LOGIN_ROUTE = "/app";

