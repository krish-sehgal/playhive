import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import type { GamePost } from "../types";
import { ArrowLeft, Clock, Loader2, MapPin, Share2, Users } from "lucide-react";
import Logo from "../components/Logo";
import Avatar from "../components/Avatar";
import { useNavigate, useParams } from "react-router-dom";
import { getGame, joinGame } from "../api/post";
import { useAuthStore } from "../store/auth.store";
import toast from "react-hot-toast";

function formatSchedule(datetime: string) {
    const date = new Date(datetime);
    const dateString = date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    const timeString = date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    return { dateString, timeString };
}

function formatCoordinates(coordinates: [number, number]) {
    const [lng, lat] = coordinates;
    return `${Math.abs(lat).toFixed(4)}°${lat >= 0 ? "N" : "S"}, ${Math.abs(lng).toFixed(4)}°${lng >= 0 ? "E" : "W"}`;
}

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
    const [game, setGame] = useState<GamePost | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [joining, setJoining] = useState(false);
    const { id } = useParams();
    const navigate = useNavigate();
    const userId = useAuthStore((state) => state.user);

    useEffect(() => {
        if (!id) return;

        getGame(id)
            .then((res) => setGame(res.data.data))
            .catch((err: unknown) =>
                setError(isAxiosError(err) ? err.response?.data?.message : "Failed to load game")
            )
            .finally(() => setLoading(false));
    }, [id]);

    async function handleJoin() {
        if (!id) return;

        setJoining(true);

        try {
            const res = await joinGame(id);
            setGame(res.data.data);
            toast.success("Joined the game!");
        } catch (err: unknown) {
            toast.error(isAxiosError(err) ? err.response?.data?.message : "Failed to join game");
        } finally {
            setJoining(false);
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-screen w-full flex-col items-center justify-center gap-3 bg-black text-white">
                <Loader2 size={28} className="animate-spin text-emerald-400" />
                <p className="text-sm text-neutral-500">Loading game...</p>
            </div>
        );
    }

    if (error || !game) {
        return (
            <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-black px-5 text-white">
                <p className="text-sm text-neutral-400">{error || "Game not found"}</p>
                <button
                    onClick={() => navigate("/")}
                    className="rounded-xl bg-emerald-400 px-6 py-2.5 text-sm font-semibold text-black hover:bg-emerald-300"
                >
                    Back to Home
                </button>
            </div>
        );
    }

    const sport = game.game_name.charAt(0).toUpperCase() + game.game_name.slice(1);
    const level = game.expected_players_level.charAt(0).toUpperCase() + game.expected_players_level.slice(1);
    const { dateString, timeString } = formatSchedule(game.schedule_datetime);
    const hostName = game.creator?.name || "Host";
    const hostInitial = hostName.charAt(0).toUpperCase();
    const creatorAvatar = game.creator?.profilePicture || undefined;
    const locationLabel = game.venue_name || formatCoordinates(game.venue_location.coordinates);
    const players = game.players ?? [];
    const spotsLeft = game.max_players - players.length - 1;
    const isFull = spotsLeft <= 0;
    const isJoined = userId !== null && players.some((p) => p._id === userId);
    const isHost = userId !== null && game.creator._id === userId;

    async function handleShare() {
        const url = `${window.location.origin}/game/${id}`;
        const title = `${sport} · ${level}`;
        const text = `Join me at this ${sport} game on PlayHive!`;

        if (navigator.share) {
            try {
                await navigator.share({ title, text, url });
                return;
            } catch (err) {
                if ((err as Error).name === "AbortError") return;
            }
        }

        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard!");
    }

    return (
        <div className="min-h-screen w-full bg-black text-white">
            {/* Top bar */}
            <div className="flex items-center justify-between border-b border-neutral-900 px-5 py-4 sm:px-10">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-800 text-neutral-300 hover:bg-neutral-900"
                    >
                        <ArrowLeft size={16} />
                    </button>
                    <span className="hidden sm:block">
                        <Logo />
                    </span>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleShare}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-800 text-neutral-300 hover:bg-neutral-900"
                    >
                        <Share2 size={15} />
                    </button>
                    <Avatar initials={hostInitial} imgUrl={creatorAvatar} />
                </div>
            </div>

            <div className="mx-auto max-w-3xl px-5 py-8 sm:px-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-400">
                        {sport}
                    </span>
                    <span className="rounded-full bg-neutral-900 px-3 py-1 text-xs font-medium text-neutral-400">
                        {level}
                    </span>
                </div>

                <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
                    {sport} · {level}
                </h1>

                {/* Host */}
                <div className="mt-3 flex items-center gap-2 text-sm text-neutral-400">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full border border-emerald-400 text-[11px] font-semibold text-emerald-400">
                        {hostInitial}
                    </div>
                    Hosted by <span className="font-medium text-white">{hostName}</span>
                </div>

                {/* Info grid */}
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <InfoRow icon={Clock} label="Date & Time" value={`${dateString} · ${timeString}`} />
                    <InfoRow icon={MapPin} label="Location" value={locationLabel} />
                </div>

                {/* Players */}
                <div className="mt-6 rounded-2xl border border-neutral-800 bg-neutral-950 p-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Users size={16} className="text-emerald-400" />
                            <span className="text-sm font-semibold">
                                {players.length + 1}/{game.max_players} players
                            </span>
                        </div>
                        <span className="text-xs text-neutral-500">
                            {isFull ? "Full" : `${spotsLeft} spots left`}
                        </span>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                        <Avatar
                            key={game.creator._id}
                            initials={hostInitial}
                            imgUrl={creatorAvatar}
                        />
                        {players.map((p) => (
                            <Avatar
                                key={p._id}
                                initials={p.name?.charAt(0).toUpperCase() || "P"}
                                imgUrl={p.profilePicture || undefined}
                            />
                        ))}
                        {!isFull && (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-neutral-700 text-xs text-neutral-500">
                                +{spotsLeft}
                            </div>
                        )}
                    </div>

                    <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-neutral-900">
                        <div
                            className="h-full rounded-full bg-emerald-400"
                            style={{ width: `${((players.length + 1) / game.max_players) * 100}%` }}
                        />
                    </div>
                </div>

                {/* Description */}
                <div className="mt-6">
                    <h2 className="text-sm font-semibold text-neutral-300">Match Details</h2>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                        Looking for {level.toLowerCase()}-level players for a {sport} game.
                    </p>
                </div>
            </div>

            {/* Sticky join bar */}
            <div className="sticky bottom-0 left-0 w-full border-t border-neutral-900 bg-black/95 px-5 py-4 backdrop-blur sm:px-10">
                <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
                    <div className="hidden sm:block">
                        <p className="text-sm font-semibold">
                            {isJoined ? "You've joined this game" : isFull ? "Game is full" : "Join this game"}
                        </p>
                        <p className="text-xs text-neutral-500">
                            {dateString} · {timeString}
                        </p>
                    </div>
                    <button
                        onClick={handleJoin}
                        disabled={joining || isJoined || isFull || isHost}
                        className={`w-full rounded-xl py-3.5 text-sm font-semibold transition-colors sm:w-auto sm:px-10 ${isJoined
                            ? "border border-emerald-400/60 text-emerald-400"
                            : "bg-emerald-400 text-black shadow-lg shadow-emerald-400/30"
                            } disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                        {joining ? (
                            <span className="flex items-center justify-center gap-2">
                                <Loader2 size={16} className="animate-spin" /> Joining...
                            </span>
                        ) : isJoined ? (
                            "Joined"
                        ) : isHost ? (
                            "Hosting"
                        ) : isFull ? (
                            "Game Full"
                        ) : (
                            "Join Game"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Game