import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";
import AppLoader from "./AppLoader";

function ProtectRoute() {
    const { user, loading } = useAuthStore();

    if (loading) {
        return <AppLoader />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default ProtectRoute;
