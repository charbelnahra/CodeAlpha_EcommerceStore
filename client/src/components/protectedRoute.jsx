import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/authContext";

// This only hides pages. The backend is what really protects the data.
export default function ProtectedRoute({ adminOnly = false }) {
  const { user, isLoading, error } = useAuth();
  const location = useLocation();

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p className="text-red-600">{error.message}</p>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (adminOnly && user.role !== "ADMIN") return <Navigate to="/" replace />;

  return <Outlet />;
}
