import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute, PublicOnlyRoute } from "./components/auth/RouteGuards";
import Landing from "./pages/Landing";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AuthCallback from "./pages/AuthCallback";
import AppShell from "./components/app/AppShell";
import Home from "./pages/app/Home";
import MyProfile from "./pages/app/MyProfile";
import EditProfile from "./pages/app/EditProfile";
import PublicProfile from "./pages/app/PublicProfile";
import ComingSoon from "./pages/app/ComingSoon";
import StaticPage from "./pages/StaticPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      {/* signed-in users are redirected away from these */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
      </Route>

      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/p/:slug" element={<StaticPage />} />

      {/* signed-in only */}
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppShell />}>
          <Route index element={<Home />} />
          <Route path="profile" element={<MyProfile />} />
          <Route path="profile/edit" element={<EditProfile />} />
          <Route path="skills" element={<ComingSoon title="Skills" />} />
          <Route path="discover" element={<ComingSoon title="Discover People" />} />
          <Route path="messages" element={<ComingSoon title="Messages" />} />
          <Route path="notifications" element={<ComingSoon title="Notifications" />} />
          <Route path="assistant" element={<ComingSoon title="AI Assistant" />} />
          <Route path="settings" element={<ComingSoon title="Settings" />} />
          <Route path="create-post" element={<ComingSoon title="Create Post" />} />
        </Route>
      </Route>

      {/* public: anyone with the link can view a profile */}
      <Route path="/profile/:handle" element={<PublicProfile />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
