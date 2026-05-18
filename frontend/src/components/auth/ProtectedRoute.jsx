import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuthStore } from "../../store/authStore";
import { dashboardPath } from "../../utils/roles";

export default function ProtectedRoute({ roles }) {
  const { accessToken, user } = useAuthStore();
  const location = useLocation();

  if (!accessToken) {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  if (roles?.length && user?.role && !roles.includes(user.role)) {
    return <Navigate replace to={dashboardPath(user.role)} />;
  }

  return <Outlet />;
}
