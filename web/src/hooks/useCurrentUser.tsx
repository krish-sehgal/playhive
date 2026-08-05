import { useEffect } from "react";
import { getCurrentUser } from "../api/auth";
import { useAuthStore } from "../store/auth.store";

export function useCurrentUser() {
    const setUser = useAuthStore((s) => s.setUser);
    const setLoading = useAuthStore((s) => s.setLoading);

    useEffect(() => {
        async function load() {
            try {
                const user = await getCurrentUser();
                setUser(user);
            } catch {
                setUser(null);
            } finally {
                setLoading(false);
            }
        }

        load();
    }, [setUser, setLoading]);
}