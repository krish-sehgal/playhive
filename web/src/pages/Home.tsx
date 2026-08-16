import { useState, useEffect, type JSX } from "react";
import { useNavigate } from 'react-router-dom';
import { Users, Play, Clock, MapPin, Plus, LogOut } from "lucide-react";

import { useAuthStore } from '../store/auth.store';
import { logout } from '../api/auth';
import { auth } from '../firebase';
import type { Game, Sport } from "../types";
import Avatar from "../components/Avatar";
import { Link } from "react-router-dom";
import { getNearbyGames } from "../api/post";

function HomePage(): JSX.Element {
  const { logout: clearAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      setLoading(true)

      const response = await logout();

      if (!response.data.success) {
        console.error('error in logout');
        return;
      }

      clearAuth();
      navigate('/login');
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      setLoading(false)
    }
  }
  
  const [games, setGames] = useState<Game[]>([]);
  const [fetchingGames, setFetchingGames] = useState(
    () => typeof navigator !== "undefined" && !!navigator.geolocation
  );

  useEffect(() => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await getNearbyGames(latitude, longitude, 10000); // 10km radius

          if (res.data?.success) {
            const fetchedGames: Game[] = res.data.data.map(
              (post: {
                _id: string;
                game_name: string;
                expected_players_level: string;
                schedule_datetime: string;
                distance: number;
              }) => {
              const date = new Date(post.schedule_datetime);
              const dateString = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
              const timeString = date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

              return {
                id: post._id,
                sport: (post.game_name.charAt(0).toUpperCase() + post.game_name.slice(1)) as Sport,
                time: `${dateString}, ${timeString}`,
                distanceKm: parseFloat((post.distance / 1000).toFixed(1)),
                host: "Unknown", // Backend doesn't populate creator name yet
                level: post.expected_players_level.charAt(0).toUpperCase() + post.expected_players_level.slice(1),
              };
            });
            setGames(fetchedGames);
          }
        } catch (error) {
          console.error("Error fetching games:", error);
        } finally {
          setFetchingGames(false);
        }
      },
      (error) => {
        console.error("Error getting location:", error);
        setFetchingGames(false);
      }
    );
  }, []);

  const displayName = auth.currentUser?.displayName || "Player";
  const initials = displayName.charAt(0).toUpperCase();
  const avatarUrl = auth.currentUser?.photoURL || undefined;

  return (
    <div className="relative h-screen w-full overflow-hidden bg-black text-white">
      {/* Mobile */}
      <div className="flex h-full w-full flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-6">
          <h1 className="text-2xl font-bold">Hi {displayName}</h1>
          <div className="flex items-center gap-3">
            <button onClick={handleLogout} disabled={loading} className="text-neutral-400 hover:text-white">
              <LogOut size={20} />
            </button>
            <Avatar initials={initials} imgUrl={avatarUrl} />
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 px-5 pt-5">
          <Link to={'/create'} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-400 py-3 font-semibold text-black hover:bg-emerald-300">
            <Users size={18} />
            Need Players
          </Link>
          <button onClick={() => alert("Searching for games...")} className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-emerald-400/60 py-3 font-semibold text-emerald-400 hover:bg-emerald-400/10">
            <Play size={16} />
            Joined Game
          </button>
        </div>

        {/* Games list */}
        <div className="flex-1 overflow-y-auto px-5 pt-6 pb-24">
          <h2 className="mb-3 text-lg font-bold">Games Near You</h2>
          <div className="flex flex-col gap-4">
            {games.length === 0 && !fetchingGames && (
              <p className="text-sm text-neutral-500">No games found nearby.</p>
            )}
            {fetchingGames && (
              <p className="text-sm text-neutral-500">Finding games near you...</p>
            )}
            {games.map((game) => (
              <div
                key={game.id}
                className="rounded-2xl border border-neutral-800 bg-neutral-950 p-4"
              >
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
                  <Link to={'/game/'+ game.id} className="rounded-xl bg-emerald-400 px-6 py-2 text-sm font-semibold text-black hover:bg-emerald-300">
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating action button */}
        <button onClick={() => navigate('/create')} className="absolute bottom-24 right-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400 text-black shadow-lg shadow-emerald-400/30 hover:bg-emerald-300 transition-transform active:scale-95">
          <Plus size={26} />
        </button>
      </div>
    </div>
  );
}

export default HomePage
