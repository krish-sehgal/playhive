import api from "./axios";

export const getCurrentUser = () =>
    api.get("/api/v1/user/me");

export const logout = () =>
    api.post("/api/v1/auth/logout");