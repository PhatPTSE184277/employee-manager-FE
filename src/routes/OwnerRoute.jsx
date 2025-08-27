import { Navigate, useLocation } from "react-router-dom";

const OwnerRoute = ({ children }) => {
    const location = useLocation();
    const isOwner = localStorage.getItem("role") === "owner";

    return isOwner ? (
        children
    ) : (
        <Navigate to="/" state={{ from: location }} replace />
    );
};

export default OwnerRoute;