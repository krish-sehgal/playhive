import api from "./axios";

export const getCurrentUser = () =>
    api.get("/user/me");

export const login = (token: string) =>
    api.post("/oauth/google/login", { token });

// export const logout = () =>
//     api.post("/api/v1/auth/logout");