import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";
import AppLoader from "./AppLoader";

function ProtectRoute() {
    const { user, loading } = useAuthStore();
    const location = useLocation();

    if (loading) {
        return <AppLoader />;
    }

    if (!user) {
        return (
            <Navigate
                to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`}
                replace
            />
        );
    }

    return <Outlet />;
}

export default ProtectRoute;
