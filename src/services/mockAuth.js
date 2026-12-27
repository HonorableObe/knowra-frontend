// Fake backend for UI testing. Turn on with VITE_USE_MOCK=true. NOT for production.
// Mimics the real response shapes from the backend documentation.
//  - email containing "taken"      -> 409 on sign-up
//  - email containing "unverified" -> 403 "verify your email" on sign-in
//  - password "wrongpass1"         -> 400 invalid email or password on sign-in
//  - any 6-digit code "123456"     -> valid (email verification AND password reset), anything else invalid
const SESSION = "knowra_mock_session";
const setSession = (on) => { try { on ? sessionStorage.setItem(SESSION, "1") : sessionStorage.removeItem(SESSION); } catch { /* noop */ } };
const hasSession = () => { try { return sessionStorage.getItem(SESSION) === "1"; } catch { return false; } };

const wait = (ms = 700) => new Promise((r) => setTimeout(r, ms));
const fail = (message, status = 400) => { const e = new Error(message); e.status = status; throw e; };
const tokens = { access: "mock-access-token" };

export const mockApi = {
  async register({ email }) {
    await wait();
    if (email.includes("taken")) fail("User already signup with this email", 409);
    return { success: true, message: "email verification code sent successfully", data: { id: "mock-user-id" } };
  },
  async login({ email, password }) {
    await wait();
    if (email.includes("unverified")) fail("Pls verify your email first before signing in", 403);
    if (password === "wrongpass1") fail("Invalid email or password", 400);
    setSession(true);
    return { success: true, message: "user signin successfully", data: { id: "mock-user-id", tokens } };
  },
  async verifyEmail({ code }) {
    await wait();
    if (code !== "123456") fail("Invalid or expired otp", 400);
    setSession(true);
    return { success: true, message: "email verified successfully", data: { id: "mock-user-id", tokens } };
  },
  async resendVerification() {
    await wait();
    return { success: true, message: "otp resent successfully if user with this email exists", data: { id: "mock-user-id" } };
  },
  async refresh() {
    await wait(200);
    if (!hasSession()) fail("Invalid or expired token", 400);
    return { success: true, message: "token refreshed successfully", data: { id: "mock-user-id", tokens } };
  },
  async logout() { await wait(200); setSession(false); return { success: true, data: {} }; },
  async forgotPassword() {
    await wait();
    return { success: true, message: "password reset otp has been sent to email if user with this email exists", data: {} };
  },
  async verifyResetOtp({ code }) {
    await wait();
    if (code !== "123456") fail("Invalid or expired token", 400);
    return { success: true, message: "otp verified successfully", data: { id: "mock-user-id", token: "valid-token" } };
  },
  async resetPassword({ token }) {
    await wait();
    if (token !== "valid-token") fail("Invalid or expired token", 400);
    return { success: true, message: "password reset successfully", data: {} };
  },
};
