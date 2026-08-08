import type { Sport } from "../types";

function SportPill({
  sport,
  active,
  onClick,
}: {
  sport: Sport;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? "bg-emerald-400 text-black"
          : "bg-neutral-900 text-neutral-300 hover:bg-neutral-800"
      }`}
    >
      {sport}
    </button>
  );
}

export default SportPill