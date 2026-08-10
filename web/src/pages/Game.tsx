import { useState } from "react";
import type { GameDetails } from "../types";
import { ArrowLeft, Clock, MapPin, Share2, Users } from "lucide-react";
import Logo from "../components/Logo";
import Avatar from "../components/Avatar";
import { useParams } from "react-router-dom";

const GAME: GameDetails = {
    sport: "Football",
    title: "Sunday Evening 5-a-side",
    date: "Sat, 14 Jun 2025",
    time: "6:00 PM",
    location: "DLF Sports Complex, Sector 45",
    distanceKm: 1.8,
    skillLevel: "Intermediate",
    host: { name: "Rahul Sharma", initial: "R" },
    playersNeeded: 10,
    players: [
        { id: "1", name: "Rahul", initial: "R" },
        { id: "2", name: "Aman", initial: "A" },
        { id: "3", name: "Vikram", initial: "V" },
        { id: "4", name: "Sana", initial: "S" },
    ],
    description:
        "Casual 5-a-side game, all skill levels welcome. Bring your own football boots, we'll have bibs for teams. Water and first aid on site.",
};

function InfoRow({
    icon: Icon,
    label,
    value,
}: {
    icon: React.ComponentType<{ size?: number; className?: string }>;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-neutral-800 bg-black px-4 py-3.5">
            <Icon size={16} className="shrink-0 text-emerald-400" />
            <div>
                <p className="text-xs text-neutral-500">{label}</p>
                <p className="text-sm font-medium text-white">{value}</p>
            </div>
        </div>
    );
}

function Game() {
    const [joined, setJoined] = useState(false);
    const spotsLeft = GAME.playersNeeded - GAME.players.length;
    const { id } = useParams();
    console.log(id);

    return (
        <div className="min-h-screen w-full bg-black text-white">
            {/* Top bar */}
            <div className="flex items-center justify-between border-b border-neutral-900 px-5 py-4 sm:px-10">
                <div className="flex items-center gap-3">
                    <button className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-800 text-neutral-300 hover:bg-neutral-900">
                        <ArrowLeft size={16} />
                    </button>
                    <span className="hidden sm:block">
                        <Logo />
                    </span>
                </div>
                <button className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-800 text-neutral-300 hover:bg-neutral-900">
                    <Share2 size={15} />
                </button>
            </div>

            <div className="mx-auto max-w-3xl px-5 py-8 sm:px-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-400">
                        {GAME.sport}
                    </span>
                    <span className="rounded-full bg-neutral-900 px-3 py-1 text-xs font-medium text-neutral-400">
                        {GAME.skillLevel}
                    </span>
                </div>

                <h1 className="mt-4 text-2xl font-bold sm:text-3xl">{GAME.title}</h1>

                {/* Host */}
                <div className="mt-3 flex items-center gap-2 text-sm text-neutral-400">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full border border-emerald-400 text-[11px] font-semibold text-emerald-400">
                        {GAME.host.initial}
                    </div>
                    Hosted by <span className="font-medium text-white">{GAME.host.name}</span>
                </div>

                {/* Info grid */}
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <InfoRow icon={Clock} label="Date & Time" value={`${GAME.date} · ${GAME.time}`} />
                    <InfoRow
                        icon={MapPin}
                        label="Location"
                        value={`${GAME.location} · ${GAME.distanceKm} km away`}
                    />
                </div>

                {/* Players */}
                <div className="mt-6 rounded-2xl border border-neutral-800 bg-neutral-950 p-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Users size={16} className="text-emerald-400" />
                            <span className="text-sm font-semibold">
                                {GAME.players.length}/{GAME.playersNeeded} players joined
                            </span>
                        </div>
                        <span className="text-xs text-neutral-500">
                            {spotsLeft > 0 ? `${spotsLeft} spots left` : "Full"}
                        </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                        {GAME.players.map((p) => (
                            <Avatar key={p.id} initials={p.initial} />
                        ))}
                        {spotsLeft > 0 && (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-neutral-700 text-xs text-neutral-500">
                                +{spotsLeft}
                            </div>
                        )}
                    </div>

                    {/* Progress bar */}
                    <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-neutral-900">
                        <div
                            className="h-full rounded-full bg-emerald-400"
                            style={{
                                width: `${(GAME.players.length / GAME.playersNeeded) * 100}%`,
                            }}
                        />
                    </div>
                </div>

                {/* Description */}
                <div className="mt-6">
                    <h2 className="text-sm font-semibold text-neutral-300">Match Details</h2>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-500">{GAME.description}</p>
                </div>
            </div>

            {/* Sticky join bar */}
            <div className="sticky bottom-0 left-0 w-full border-t border-neutral-900 bg-black/95 px-5 py-4 backdrop-blur sm:px-10">
                <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
                    <div className="hidden sm:block">
                        <p className="text-sm font-semibold">
                            {spotsLeft > 0 ? `${spotsLeft} spots left` : "Game is full"}
                        </p>
                        <p className="text-xs text-neutral-500">
                            {GAME.date} · {GAME.time}
                        </p>
                    </div>
                    <button
                        onClick={() => setJoined((j) => !j)}
                        disabled={spotsLeft === 0 && !joined}
                        className={`w-full rounded-xl py-3.5 text-sm font-semibold transition-colors sm:w-auto sm:px-10 ${joined
                            ? "border border-emerald-400/60 text-emerald-400"
                            : "bg-emerald-400 text-black shadow-lg shadow-emerald-400/30"
                            } disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                        {joined ? "Leave Game" : spotsLeft === 0 ? "Game Full" : "Join Game"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Game
