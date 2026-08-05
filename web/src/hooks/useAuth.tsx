import { useAuthStore } from "../store/auth.store";

function useAuth() {
    const User = useAuthStore((state) => state.user);
    const Loading = useAuthStore((state) => state.loading);
    
    if (User === null && Loading === false) {
        return false;
    } else if (User !== null && Loading === false) {
        return true;
    }
}

export default useAuth
