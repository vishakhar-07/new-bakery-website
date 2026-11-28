
import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute() {
  const token = localStorage.getItem("adminToken");
  const adminUser = localStorage.getItem("adminUser");

  if (!token || !adminUser) {
    return <Navigate to="/admin/login" replace />;
  }

  try {
    const user = JSON.parse(adminUser);

    if (user.role !== "admin") {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminUser");

      return <Navigate to="/admin/login" replace />;
    }
  } catch (error) {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");

    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
