import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const hasAccess = (user, roles) => {
  if (!roles || roles.length === 0) return true;
  return roles.includes(user?.role);
};

export const ProtectedRoute = ({ roles, children }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (!hasAccess(user, roles)) return <Navigate to="/" replace />;
  return children;
};
