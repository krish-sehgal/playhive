import { useAuthStore } from '../store/auth.store.ts';
import { useEffect } from 'react';
import { getCurrentUser } from '../api/auth.ts';

export function useAuth() {
    const { setUser, setLoading } = useAuthStore();

    useEffect(() => {
        async function loadUser() {
            setLoading(true);
            try {
                const response = await getCurrentUser();
                setUser(response.data.data.userId);
            } catch (error) {
                console.error('Error fetching user:', error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        }

        loadUser();
    }, [setUser, setLoading]);
}
