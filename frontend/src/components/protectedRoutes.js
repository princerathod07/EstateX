import { Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();

  // Wait until authentication check is complete
  if (loading) {
    return <div style={{ padding: "40px", textAlign: "center" }}>
      Loading EstateX...
    </div>;
  }

  // Redirect if user is not logged in
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check user permissions if roles are specified
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;
