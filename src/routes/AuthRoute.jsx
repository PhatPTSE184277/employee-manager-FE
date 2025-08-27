import { Navigate, useLocation } from "react-router-dom";

const AuthRoute = ({ children }) => {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    return children;
  }

  if (token) {
    if (role === "owner") {
      return <Navigate to="/owner/employees" replace />;
    } else if (role === "employee") {
      return <Navigate to="/employee/tasks" replace />;
    }
  }

  return children;
};

export default AuthRoute;