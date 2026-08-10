import { Play } from "lucide-react";
import { type JSX } from "react";

export default function AppLoader(): JSX.Element {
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

      {/* Dots indicator */}
      <div className="absolute bottom-14 flex items-center gap-2">
        <span
          className="h-2 w-2 animate-bounce rounded-full bg-emerald-400"
          style={{ animationDelay: "0ms", animationDuration: "900ms" }}
        />
        <span
          className="h-2 w-2 animate-bounce rounded-full bg-emerald-400"
          style={{ animationDelay: "150ms", animationDuration: "900ms" }}
        />
        <span
          className="h-2 w-2 animate-bounce rounded-full bg-emerald-400"
          style={{ animationDelay: "300ms", animationDuration: "900ms" }}
        />
      </div>
    </div>
  );
}