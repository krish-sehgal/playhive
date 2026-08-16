import { useAuthStore } from '../store/auth.store.ts';
import { useEffect } from 'react';
import { isAxiosError } from 'axios';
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
                if (!isAxiosError(error) || error.response?.status !== 401) {
                    console.error('Error fetching user:', error);
                }
                setUser(null);
            } finally {
                setLoading(false);
            }
        }

        loadUser();
    }, [setUser, setLoading]);
}
