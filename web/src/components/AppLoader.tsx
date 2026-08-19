import { Play } from "lucide-react";
import { useEffect, useState, type JSX } from "react";

export default function AppLoader(): JSX.Element {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev < 75) return Math.min(prev + ((75 / 3) * 0.1), 75);
        if (prev < 90) return Math.min(prev + ((20 / 2) * 0.1), 95);
        return prev;
      });
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-neutral-950 text-white">
      {/* Glowing icon */}
      <div className="relative flex h-24 w-24 items-center justify-center">
        <div className="absolute h-full w-full animate-pulse rounded-full bg-emerald-400/20 blur-xl" />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-emerald-400 shadow-[0_0_25px_rgba(52,211,153,0.5)]">
          <Play size={28} className="ml-1 fill-emerald-400 text-emerald-400" />
        </div>
      </div>

      {/* Title */}
      <h1 className="mt-6 text-center text-3xl font-bold leading-tight">
        PlayHive
      </h1>

      {/* Subtitle */}
      <p className="mt-2 text-sm text-neutral-500">Find your game. Fast.</p>

      {/* Loading bar */}
      <div className="absolute bottom-14 w-64">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-800">
          <div
            className="h-full rounded-full bg-emerald-400 transition-[width] duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-center text-xs text-neutral-500">
          {Math.floor(progress)}%
        </p>
      </div>
    </div>
  );
}