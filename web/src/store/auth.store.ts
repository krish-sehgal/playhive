import { create } from "zustand";

interface AuthState {
    user: string | null;
    loading: boolean;

    setUser: (user: string | null) => void;
    setLoading: (loading: boolean) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    loading: true,

    setUser: (user) => set({ user }),

    setLoading: (loading) => set({ loading }),

    logout: () =>
        set({
            user: null,
        }),
}));