import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const ProtectedRoute = ({ allowedRoles, children }) => {
  const { auth } = useAuth();

  if (!auth?.token) {
    const loginType = allowedRoles?.includes("MainAdmin") ? "admin" : "college";
    return <Navigate to={`/login?type=${loginType}`} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(auth.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
