// ============================================================================
// BACKEND CONNECTION SETTINGS — the ONE file to edit when the API changes
// Source: the backend engineer's API documentation (Knowra API Documentation)
// ============================================================================

// @CONNECT-1  Base URL. His docs say the dev host is http://127.0.0.1:8000/api/v1
// Set VITE_API_BASE_URL in .env (local) or in Vercel (live). It MUST include /api/v1
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1").replace(/\/$/, "");
export const USE_COOKIES = import.meta.env.VITE_USE_COOKIES === "true";
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

// @CONNECT-2  Endpoints. The first four are CONFIRMED by his docs.
// Entries marked NOT IN DOCS are guesses: ask him, then fix them. null = does not exist yet.
export const ENDPOINTS = {
  register:           { method: "POST",  path: "/auth/signup" },        // documented
  verifyEmail:        { method: "PATCH", path: "/auth/email/verify" },   // documented
  resendVerification: { method: "PATCH", path: "/auth/email/resend" },   // documented
  login:              { method: "POST",  path: "/auth/signin" },        // documented
  forgotPassword:     { method: "POST",  path: "/auth/forgot-password" }, // NOT IN DOCS (guess)
  resetPassword:      { method: "POST",  path: "/auth/reset-password" },  // NOT IN DOCS (guess)
  logout:             null,                                             // NOT IN DOCS: logout just clears the saved login
  me:                 null,                                             // NOT IN DOCS: we keep the user id saved from login
  googleStart:        { method: "GET",   path: "/auth/google" },        // NOT IN DOCS (guess)
};

// Where users land after a successful sign-in (protected area, built in the next phase)
export const AFTER_LOGIN_ROUTE = "/app";