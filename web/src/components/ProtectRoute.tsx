import { Navigate, Outlet } from "react-router-dom";

interface ProtectRouteProps {
    isAuthenticated: boolean;
}

function ProtectRoute({ isAuthenticated }: ProtectRouteProps) {
    return isAuthenticated ? <Outlet /> : <Navigate to="/login" />;
}

export default ProtectRoute;
