import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { AFTER_LOGIN_ROUTE } from "../../config/endpoints";
import Spinner from "../ui/Spinner";

// Only signed-in users can see these routes
export function ProtectedRoute() {
  const { isAuthenticated, booting } = useAuth();
  const location = useLocation();
  if (booting) return <Spinner full />;
  if (!isAuthenticated) return <Navigate to="/signin" replace state={{ from: location }} />;
  return <Outlet />;
}

// Sign-in / sign-up pages: signed-in users get sent onward
export function PublicOnlyRoute() {
  const { isAuthenticated, booting } = useAuth();
  if (booting) return <Spinner full />;
  if (isAuthenticated) return <Navigate to={AFTER_LOGIN_ROUTE} replace />;
  return <Outlet />;
}
