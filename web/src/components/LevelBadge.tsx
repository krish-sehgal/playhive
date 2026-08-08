import type { Game } from "../types";

export default function LevelBadge({ level }: { level: Game["level"] }) {
  return (
    <span className="rounded-full bg-neutral-800 px-3 py-1 text-xs font-medium text-neutral-300">
      {level}
    </span>
  );
}