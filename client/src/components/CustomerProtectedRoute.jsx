
import { Navigate, Outlet } from "react-router-dom";

function CustomerProtectedRoute() {
  const token = localStorage.getItem("customerToken");
  const customerUser = localStorage.getItem("customerUser");

  if (!token || !customerUser) {
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(customerUser);

    if (user.role !== "customer") {
      localStorage.removeItem("customerToken");
      localStorage.removeItem("customerUser");

      return <Navigate to="/login" replace />;
    }
  } catch (error) {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customerUser");

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default CustomerProtectedRoute;
