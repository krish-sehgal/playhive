import { useState, useEffect, type JSX } from "react";
import { useNavigate } from 'react-router-dom';
import { Users, Play, Clock, MapPin, Plus, Home as HomeIcon, Compass, MessageCircle, User, Circle, LogOut } from "lucide-react";

import { useAuthStore } from '../store/auth.store';
import { logout } from '../api/auth';
import { auth } from '../firebase';
import type { Game, Sport } from "../types";
import SportPill from "../components/SportPill";
import LevelBadge from "../components/LevelBadge";
import Avatar from "../components/Avatar";
import { Link } from "react-router-dom";
import { getNearbyGames } from "../api/post";

// ---- No Mock data for games anymore --------------------------------------------------------------

const SPORTS: Sport[] = ["Football", "Cricket", "Badminton", "Basketball", "Tennis"];

function HomePage(): JSX.Element {
  const { user, logout: clearAuth } = useAuthStore();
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

  const [activeSport, setActiveSport] = useState<Sport>("Football");
  const [games, setGames] = useState<Game[]>([]);
  const [fetchingGames, setFetchingGames] = useState(false);

  useEffect(() => {
    if (!navigator.geolocation) return;

    setFetchingGames(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await getNearbyGames(latitude, longitude, 10000); // 10km radius
          
          if (res.data?.success) {
            const fetchedGames: Game[] = res.data.data.map((post: any) => {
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
      <div className="flex h-full w-full flex-col md:hidden">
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
            Join Game
          </button>
        </div>

        {/* Sport filter pills */}
        <div className="flex gap-2 overflow-x-auto px-5 pt-5 pb-2">
          {SPORTS.map((s) => (
            <SportPill
              key={s}
              sport={s}
              active={activeSport === s}
              onClick={() => setActiveSport(s)}
            />
          ))}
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
                  <button onClick={() => alert("Successfully joined!")} className="rounded-xl bg-emerald-400 px-6 py-2 text-sm font-semibold text-black hover:bg-emerald-300">
                    Join
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating action button */}
        <button onClick={() => navigate('/create')} className="absolute bottom-24 right-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400 text-black shadow-lg shadow-emerald-400/30 hover:bg-emerald-300 transition-transform active:scale-95">
          <Plus size={26} />
        </button>

        {/* Bottom nav */}
        <div className="flex items-center justify-around border-t border-neutral-900 bg-black/95 py-3">
          {[
            { icon: HomeIcon, label: "Home", path: "/" },
            { icon: Compass, label: "Explore", path: "/explore" },
            { icon: Plus, label: "Create", path: "/create" },
            { icon: MessageCircle, label: "Chats", path: "/chats" },
            { icon: User, label: "Profile", path: "/profile" },
          ].map(({ icon: Icon, label, path }) => (
            <Link
              key={label}
              to={path}
              className={`flex flex-col items-center gap-1 text-xs ${window.location.pathname === path ? "text-emerald-400" : "text-neutral-500"
                }`}
            >
              <Icon size={20} />
              {label}
            </Link>
          ))}
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden h-full w-full flex-col p-6 md:flex">
        {/* Top nav */}
        <div className="flex items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950 px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold">PlayHive</span>
            <Circle size={7} className="fill-emerald-400 text-emerald-400" />
          </div>

          <div className="flex items-center gap-2 rounded-full bg-black/40 p-1">
            {SPORTS.map((s) => (
              <SportPill
                key={s}
                sport={s}
                active={activeSport === s}
                onClick={() => setActiveSport(s)}
              />
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button onClick={handleLogout} disabled={loading} className="text-neutral-400 hover:text-white">
              <LogOut size={20} />
            </button>
            <Avatar initials={initials} imgUrl={avatarUrl} />
            <Link to="/create" className="flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-black hover:bg-emerald-300">
              <Plus size={16} />
              Create Game
            </Link>
          </div>
        </div>

        {/* Body */}
        <div className="mt-6 flex flex-1 gap-6 overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 shrink-0 rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
            <h1 className="text-xl font-bold">Hi {displayName}</h1>
            <p className="mt-1 text-sm text-neutral-500">What are you playing today?</p>

            <div className="mt-5 flex flex-col gap-3">
              <Link to={'/create'} className="flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 font-semibold text-black hover:bg-emerald-300">
                <Users size={18} />
                Need Players
              </Link>
              <button onClick={() => alert("Searching for games...")} className="flex items-center gap-2 rounded-xl border border-emerald-400/60 px-4 py-3 font-semibold text-emerald-400 hover:bg-emerald-400/10">
                <Play size={16} />
                Join Game
              </button>
            </div>
          </div>

          {/* Games panel */}
          <div className="flex-1 overflow-y-auto rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Games Near You</h2>
              <span className="rounded-full bg-neutral-900 px-3 py-1 text-xs text-neutral-400">
                {fetchingGames ? "..." : games.length} matches nearby
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-5">
              {games.length === 0 && !fetchingGames && (
                <p className="col-span-2 text-sm text-neutral-500">No games found nearby.</p>
              )}
              {fetchingGames && (
                <p className="col-span-2 text-sm text-neutral-500">Finding games near you...</p>
              )}
              {games.map((game) => (
                <div
                  key={game.id}
                  className="rounded-2xl border border-neutral-800 bg-black p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-400">{game.sport}</span>
                    <button onClick={() => alert("Successfully joined!")} className="rounded-lg bg-emerald-400 px-4 py-1.5 text-sm font-semibold text-black hover:bg-emerald-300">
                      Join
                    </button>
                  </div>

                  <span className="mt-2 inline-block rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-400">
                    Players Needed
                  </span>

                  <div className="mt-3 flex flex-col gap-1.5 text-sm text-neutral-400">
                    <span className="flex items-center gap-2">
                      <Clock size={14} />
                      {game.time}
                    </span>
                    <span className="flex items-center gap-2">
                      <MapPin size={14} />
                      {game.distanceKm} km away
                    </span>
                    <span>Hosted by {game.host}</span>
                  </div>

                  <div className="mt-3">
                    <LevelBadge level={game.level} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Floating action button */}
        <button onClick={() => navigate('/create')} className="absolute bottom-8 right-8 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400 text-black shadow-lg shadow-emerald-400/30 hover:bg-emerald-300 transition-transform active:scale-95">
          <Plus size={26} />
        </button>
      </div>
    </div>
  );
}

export default HomePage
