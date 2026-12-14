// Fake backend for UI testing. Turn on with VITE_USE_MOCK=true. NOT for production.
//  - any email containing "taken" -> "email already registered" on sign-up
//  - password "wrongpass1"        -> invalid credentials on sign-in
//  - email containing "unverified"-> sign-in says verify your email first
//  - verification code "123456"   -> valid, anything else invalid
//  - reset token "valid-token"    -> valid, anything else expired
const wait = (ms = 700) => new Promise((r) => setTimeout(r, ms));
const fail = (message, status = 400) => { const e = new Error(message); e.status = status; throw e; };

export const mockApi = {
  async register({ email }) {
    await wait();
    if (email.includes("taken")) fail("An account with this email already exists.", 409);
    return { message: "Verification code sent" };
  },
  async login({ email, password }) {
    await wait();
    if (email.includes("unverified")) fail("Please verify your email first.", 403);
    if (password === "wrongpass1") fail("Invalid email or password.", 401);
    return { token: "mock-token", user: { id: "1", firstName: "Tunde", lastName: "Adebayo", email } };
  },
  async verifyEmail({ code }) {
    await wait();
    if (code !== "123456") fail("That code is incorrect or has expired.");
    return { message: "Email verified" };
  },
  async resendVerification() { await wait(); return { message: "Sent" }; },
  async forgotPassword() { await wait(); return { message: "If that email exists, a reset link was sent." }; },
  async resetPassword({ token }) {
    await wait();
    if (token !== "valid-token") fail("This reset link is invalid or has expired.");
    return { message: "Password updated" };
  },
  async logout() { await wait(200); return {}; },
  async me() {
    await wait(200);
    return { user: { id: "1", firstName: "Tunde", lastName: "Adebayo", email: "tunde@university.edu" } };
  },
};
