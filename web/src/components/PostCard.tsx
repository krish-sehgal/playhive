import { Clock, MapPin } from "lucide-react"
import { Link } from "react-router-dom"
import type { Game } from "../types"

function PostCard({ game }: { game: Game }) {
    return (
        <div key={game.id} className="rounded-2xl border border-neutral-800 bg-neutral-950 p-4">
            <div className="flex items-center justify-between">
                <span className="font-semibold text-emerald-400">{game.sport}</span>
                <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-400">
                    Players Needed
                </span>
            </div>

            <div className="mt-3 flex items-center gap-4 text-sm text-neutral-400">
                <span className="flex items-center gap-1">
                    <Clock size={14} />
                    {game.time}
                </span>
                <span className="flex items-center gap-1">
                    <MapPin size={14} />
                    {game.distanceKm} km away
                </span>
            </div>

            <div className="mt-3 flex justify-end">
                <Link to={'/game/' + game.id} className="rounded-xl bg-emerald-400 px-6 py-2 text-sm font-semibold text-black hover:bg-emerald-300">
                    View
                </Link>
            </div>
        </div>
    )
}

export default PostCard
