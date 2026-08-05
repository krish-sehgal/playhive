import axios from "axios";

export const login = async (token: string) => {
    const { data } = await axios.post("/auth/google", {
        token,
    });

    return data.data;
};

export const getCurrentUser = async () => {
    const { data } = await axios.get("/auth/me");

    return data.data;
};

export const logout = async () => {
    await axios.post("/auth/logout");
};