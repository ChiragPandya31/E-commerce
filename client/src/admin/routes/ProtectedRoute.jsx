import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const ProtectedRoute = () => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return null; // or a spinner

  const isAdmin = isAuthenticated && user?.role === "admin";

  return isAdmin ? <Outlet /> : <Navigate to="/admin/login" replace />;
};

export default ProtectedRoute;
