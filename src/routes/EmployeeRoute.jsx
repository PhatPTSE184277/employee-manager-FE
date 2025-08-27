import { Navigate, useLocation } from "react-router-dom";

const EmployeeRoute = ({ children }) => {
    const location = useLocation();
    const isAdmin = localStorage.getItem("role") === "employee";

    return isAdmin ? (
        children
    ) : (
        <Navigate to="/" state={{ from: location }} replace />
    );
};

export default EmployeeRoute;