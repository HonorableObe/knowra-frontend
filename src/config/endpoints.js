// ============================================================================
// BACKEND CONNECTION SETTINGS  — the ONE file to edit when connecting the API
// ============================================================================

// @CONNECT-1  Base URL + auth mode (set in .env, never hardcode)
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000").replace(/\/$/, "");
export const USE_COOKIES = import.meta.env.VITE_USE_COOKIES === "true";
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

// @CONNECT-2  Endpoint paths + HTTP methods.
// !! PLACEHOLDERS !! These are NOT confirmed. Replace every path and method with
// the real ones from the backend engineer (or his Postman/Swagger docs).
export const ENDPOINTS = {
  register:           { method: "POST", path: "/api/auth/register" },
  login:              { method: "POST", path: "/api/auth/login" },
  verifyEmail:        { method: "POST", path: "/api/auth/verify-email" },
  resendVerification: { method: "POST", path: "/api/auth/resend-verification" },
  forgotPassword:     { method: "POST", path: "/api/auth/forgot-password" },
  resetPassword:      { method: "POST", path: "/api/auth/reset-password" },
  logout:             { method: "POST", path: "/api/auth/logout" },
  me:                 { method: "GET",  path: "/api/auth/me" },
  // @CONNECT-6  Google sign-in: full-page redirect to the backend's Google route
  googleStart:        { method: "GET",  path: "/api/auth/google" },
};

// Where users land after a successful sign-in (protected area, built in the next phase)
export const AFTER_LOGIN_ROUTE = "/app";
