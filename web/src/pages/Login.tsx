import { useState } from "react";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../firebase";
import { getCurrentUser, login } from "../api/auth";
import { useAuthStore } from "../store/auth.store";
import { useNavigate } from "react-router-dom";
import { MapPin, UserCheck, Zap } from "lucide-react";
import type { Feature } from "../types";
import Logo from "../components/Logo";
import FeatureRow from "../components/FeatureRow";

const provider = new GoogleAuthProvider();

// ---- Data -------------------------------------------------------------------

const FEATURES: Feature[] = [
  {
    icon: MapPin,
    title: "Games Near You",
    description: "Discover matches close to home or work.",
  },
  {
    icon: UserCheck,
    title: "Real Players",
    description: "Join active games with verified hosts.",
  },
  {
    icon: Zap,
    title: "Join in 60s",
    description: "Fast discovery, fewer taps, no friction.",
  },
];

function GoogleButton({
  loading,
  onClick,
}: {
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-800 bg-neutral-950 py-3.5 text-sm font-medium text-white transition-colors hover:bg-neutral-900 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <svg width="16" height="16" viewBox="0 0 48 48">
        <path
          fill="#FFC107"
          d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z"
        />
        <path
          fill="#FF3D00"
          d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6 29.5 4 24 4c-7.7 0-14.4 4.4-17.7 10.7z"
        />
        <path
          fill="#4CAF50"
          d="M24 44c5.4 0 10.3-1.8 14.1-5l-6.5-5.5c-2 1.4-4.6 2.3-7.6 2.3-5.3 0-9.7-3.4-11.3-8.1l-6.5 5C9.5 39.6 16.2 44 24 44z"
        />
        <path
          fill="#1976D2"
          d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.5l6.5 5.5C41.6 35.8 44 30.4 44 24c0-1.3-.1-2.7-.4-3.5z"
        />
      </svg>
      {loading ? "Logging in..." : "Continue with Google"}
    </button>
  );
}

// ---- Main component -----------------------------------------------------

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
    <div className="w-full bg-black">
      {/* Mobile */}
      <div className="flex min-h-screen w-full flex-col bg-neutral-950 px-6 py-8 text-white md:hidden">
        <Logo />

        <h1 className="mt-6 text-2xl font-bold leading-snug">Let's get you in the game.</h1>
        <p className="mt-1 text-sm text-neutral-500">Sign in to find players near you.</p>

        <div className="mt-10 flex items-center gap-3">
          <div className="h-px flex-1 bg-neutral-800" />
          <span className="text-[10px] font-medium tracking-widest text-neutral-500">
            CONTINUE WITH
          </span>
          <div className="h-px flex-1 bg-neutral-800" />
        </div>

        <div className="mt-4">
          <GoogleButton loading={loading} onClick={handleGoogleLogin} />
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden min-h-screen w-full bg-black md:grid md:grid-cols-2">
        <div className="flex flex-col justify-between px-16 py-14">
          <div>
            <Logo />
            <h1 className="mt-8 max-w-md text-5xl font-bold leading-tight text-white">
              Find your game. Fast.
            </h1>
            <p className="mt-4 max-w-sm text-sm text-neutral-500">
              Join pickup games near you in under 60 seconds.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {FEATURES.map((f) => (
              <FeatureRow key={f.title} {...f} />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-center px-16">
          <div className="w-full max-w-sm rounded-3xl border border-neutral-800 bg-neutral-950 p-8">
            <div className="text-center">
              <Logo className="justify-center" />
              <h2 className="mt-4 text-xl font-bold text-white">Let's get you in the game.</h2>
              <p className="mt-1 text-sm text-neutral-500">Sign in to find players near you.</p>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <div className="h-px flex-1 bg-neutral-800" />
              <span className="text-[10px] font-medium tracking-widest text-neutral-500">
                CONTINUE WITH
              </span>
              <div className="h-px flex-1 bg-neutral-800" />
            </div>

            <div className="mt-4">
              <GoogleButton loading={loading} onClick={handleGoogleLogin} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;