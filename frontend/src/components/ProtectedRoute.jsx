import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ roles, children }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  if (!token || !user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  if (user.role === "doctor" && user.approval_status !== "APPROVED") {
    return <Navigate to="/pending" replace />;
  }
  return children;
}