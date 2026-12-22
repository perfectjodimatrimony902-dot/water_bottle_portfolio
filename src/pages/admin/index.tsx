import { Navigate } from "@/__compat__/react-router-dom";

export default function AdminIndexPage() {
  return <Navigate to="/admin/dashboard" replace />;
}
