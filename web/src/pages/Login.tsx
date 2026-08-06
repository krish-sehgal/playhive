import { useState } from "react";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth"
import { auth } from "../firebase";
import { getCurrentUser, login } from "../api/auth";
import { useAuthStore } from "../store/auth.store";
import { useNavigate } from "react-router-dom";

const provider = new GoogleAuthProvider();

function Login() {
    const navigate = useNavigate();
    const setUser = useAuthStore((state) => state.setUser);
    const [loading, setLoading] = useState(false);

    async function handleGoogleLogin() {
        try {
            setLoading(true);
            const result = await signInWithPopup(auth, provider);
            const token = await result.user.getIdToken();

            const response = await login(token);

            if (!response.data.success) {
                console.error("Login failed");
                return;
            }

            const user = await getCurrentUser();

            setUser(user.data.data.userId);

            navigate("/");
        } catch (error) {
            console.error("Error during Google login:", error);
        } finally {
            setLoading(false);
        }
    }
    return (
        <div>
            <h1>login page</h1>
            <button onClick={handleGoogleLogin} disabled={loading}>
                {loading ? "Logging in..." : "login with google"}
            </button>
        </div>
    )
}

export default Login