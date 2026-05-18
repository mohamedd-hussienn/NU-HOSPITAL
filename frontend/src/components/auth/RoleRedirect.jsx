import { Navigate } from "react-router-dom";

import { useAuthStore } from "../../store/authStore";
import { dashboardPath } from "../../utils/roles";

export default function RoleRedirect() {
  const { accessToken, user } = useAuthStore();
  return <Navigate replace to={accessToken ? dashboardPath(user?.role) : "/login"} />;
}
