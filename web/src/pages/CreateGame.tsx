import React, { type JSX, useEffect, useState } from "react";
import L from "leaflet";
import { isAxiosError } from "axios";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Calendar, Clock, Crosshair, Minus, Plus, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import Logo from "../components/Logo";
import Avatar from "../components/Avatar";
import { createGame } from "../api/post";
import toast from "react-hot-toast";

// ---- Types ----------------------------------------------------------------

type Sport = "Football" | "Cricket" | "Badminton" | "Basketball" | "Tennis";
type SkillLevel = "Beginner" | "Intermediate" | "Advanced";

type PlaceResult = {
  display_name: string;
  lat: string;
  lon: string;
};

const SPORTS: Sport[] = ["Football", "Cricket", "Badminton", "Basketball", "Tennis"];
const SKILL_LEVELS: SkillLevel[] = ["Beginner", "Intermediate", "Advanced"];

const PIN_ICON = L.divIcon({
  className: "",
  iconSize: [28, 28],
  iconAnchor: [14, 27],
  html: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" fill="#34d399" stroke="#fff" stroke-width="1.5"/><circle cx="12" cy="10" r="3" fill="#0a0a0a"/></svg>',
});

// ---- Small building blocks --------------------------------------------------

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="mb-2 block text-sm text-neutral-400">{children}</label>;
}

function MapClickHandler({ onPin }: { onPin: (latlng: [number, number]) => void }) {
  useMapEvents({
    click(e) {
      onPin([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

function FlyToMap({ target }: { target: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target, 15);
  }, [map, target]);
  return null;
}

// ---- Main component -----------------------------------------------------

export default function CreateGame(): JSX.Element {
  const [sport, setSport] = useState<Sport>("Football");
  const [venueName, setVenueName] = useState("");
  const [pin, setPin] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PlaceResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [date, setDate] = useState("2026-08-17");
  const [time, setTime] = useState("18:00");
  const [playersNeeded, setPlayersNeeded] = useState(4);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>("Intermediate");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }

      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(searchQuery)}`
        );
        const data = await res.json();
        setSearchResults(data ?? []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  async function handlePin(lat: number, lng: number) {
    setPin([lat, lng]);
    setLocationError("");

    if (!venueName.trim()) {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
        );
        const data = await res.json();
        setVenueName(data?.display_name ?? `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      } catch {
        setVenueName(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
      }
    }
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setLocationError("Location isn't supported on this device.");
      return;
    }

    setLocating(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setPin([latitude, longitude]);

        if (!venueName.trim()) {
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            );
            const data = await res.json();
            setVenueName(data?.display_name ?? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
          } catch {
            setVenueName(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
          }
        }

        setLocating(false);
      },
      (error) => {
        setLocating(false);
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? "Location permission denied."
            : "Couldn't get your location."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function handleSelectPlace(place: PlaceResult) {
    const lat = parseFloat(place.lat);
    const lng = parseFloat(place.lon);

    setPin([lat, lng]);
    if (!venueName.trim()) setVenueName(place.display_name);
    setSearchQuery("");
    setSearchResults([]);
    setLocationError("");
  }

  async function handleCreateGame() {
    if (!venueName.trim()) {
      setLocationError("Please name the venue.");
      return;
    }

    if (!pin) {
      setLocationError("Please pin the location on the map.");
      return;
    }

    setSubmitting(true);

    // Combine date and time into ISO string
    const schedule = new Date(`${date}T${time}:00`);

    const payload = {
      game_name: sport.toLowerCase(),
      expected_players_level: skillLevel.toLowerCase(),
      schedule_datetime: schedule.toISOString(),
      venue_location: {
        type: "Point" as const,
        coordinates: [pin[1], pin[0]] as [number, number],
      },
      venue_name: venueName.trim(),
      max_players: playersNeeded,
    };

    try {
      await createGame(payload);
      alert("Game created successfully!");
      navigate("/");
    } catch (err: unknown) {
      console.error(err);
      toast.error(isAxiosError(err) ? err.response?.data?.message : "Failed to create game");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-black text-white">
      {/* Top nav */}
      <div className="flex items-center justify-between border-b border-neutral-900 px-6 py-4 sm:px-10">
        <Logo />
        <div className="flex items-center gap-4">
          <Avatar
            initials={auth.currentUser?.displayName?.charAt(0).toUpperCase() || "U"}
            imgUrl={auth.currentUser?.photoURL || undefined}
          />
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-2xl">
        <div className="px-4 py-2">
          <h1 className="text-3xl font-bold">Create a Game</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Fill in the details and find players in minutes.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
          {/* Location */}
          <div>
            <FieldLabel>Where are you playing?</FieldLabel>
            <input
              type="text"
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
              placeholder="Venue name, e.g. City Park Ground"
              className="w-full rounded-xl border border-neutral-800 bg-black px-4 py-3.5 text-sm font-medium text-white placeholder:text-neutral-500 focus:outline-none"
            />
            <p className="mt-2 text-xs text-neutral-500">
              Search for a place, tap the map, or use GPS to pin the exact spot.
            </p>

            {/* Search */}
            <div className="relative mt-3">
              <div className="flex items-center gap-3 rounded-xl border border-neutral-800 bg-black px-4 py-3">
                <Search size={16} className="shrink-0 text-neutral-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for a ground or street..."
                  className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
                />
                {searching && (
                  <span className="shrink-0 text-xs text-neutral-500">Searching...</span>
                )}
              </div>
              {searchResults.length > 0 && (
                <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 shadow-xl">
                  {searchResults.map((place, index) => (
                    <button
                      key={`${place.display_name}-${index}`}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelectPlace(place)}
                      className="block w-full border-b border-neutral-800 px-4 py-3 text-left text-sm text-neutral-300 last:border-b-0 hover:bg-neutral-900"
                    >
                      {place.display_name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Map */}
            <div className="relative mt-3 overflow-hidden rounded-xl border border-neutral-800">
              <MapContainer
                center={[28.6139, 77.209]}
                zoom={10}
                scrollWheelZoom={false}
                className="z-0 h-64 w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"
                />
                <MapClickHandler onPin={(latlng) => handlePin(latlng[0], latlng[1])} />
                <FlyToMap target={pin} />
                {pin && <Marker position={pin} icon={PIN_ICON} />}
              </MapContainer>
              {pin ? (
                <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-black/80 px-3 py-1 text-xs text-emerald-400">
                  Pin set · tap the map to move it
                </span>
              ) : (
                <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-black/80 px-3 py-1 text-xs text-neutral-400">
                  Tap the map to drop a pin
                </span>
              )}
            </div>

            {/* GPS */}
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={locating}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-400/5 py-3 text-sm font-medium text-emerald-400 hover:bg-emerald-400/10 disabled:opacity-50"
            >
              <Crosshair size={16} className="shrink-0" />
              {locating ? "Locating..." : "Use my current location"}
            </button>
            {locationError && <p className="mt-2 text-xs text-red-400">{locationError}</p>}
          </div>

          {/* Sport */}
          <div className="mt-6">
            <FieldLabel>Sport</FieldLabel>
            <div className="relative">
              <select
                value={sport}
                onChange={(e) => setSport(e.target.value as Sport)}
                className="w-full appearance-none rounded-xl border border-neutral-800 bg-black px-4 py-3.5 text-sm font-medium text-white focus:outline-none"
              >
                {SPORTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <svg
                className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
          </div>

          {/* Date & Time */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <FieldLabel>Date</FieldLabel>
              <div className="flex items-center gap-3 rounded-xl border border-neutral-800 bg-black px-4 py-3.5">
                <Calendar size={16} className="shrink-0 text-blue-400" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-white focus:outline-none scheme-dark"
                />
              </div>
            </div>
            <div>
              <FieldLabel>Time</FieldLabel>
              <div className="flex items-center gap-3 rounded-xl border border-neutral-800 bg-black px-4 py-3.5">
                <Clock size={16} className="shrink-0 text-blue-400" />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-white focus:outline-none scheme-dark"
                />
              </div>
            </div>
          </div>

          {/* Players Needed */}
          <div className="mt-6">
            <FieldLabel>Total Players</FieldLabel>
            <p className="mb-2 mt-1 text-xs text-neutral-500">Including you — pick 5 for a total of 5 players.</p>
            <div className="flex items-center justify-between rounded-xl border border-neutral-800 bg-black px-4 py-3">
              <button
                type="button"
                onClick={() => setPlayersNeeded((n) => Math.max(2, n - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-700 text-neutral-300 hover:border-neutral-500"
              >
                <Minus size={16} />
              </button>
              <span className="text-lg font-bold">{playersNeeded}</span>
              <button
                type="button"
                onClick={() => setPlayersNeeded((n) => Math.min(30, n + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-400/60 text-emerald-400 hover:bg-emerald-400/10"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Skill Level */}
          <div className="mt-6">
            <FieldLabel>Skill Level</FieldLabel>
            <div className="flex gap-2 overflow-x-scroll">
              {SKILL_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSkillLevel(level)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${skillLevel === level
                    ? "bg-emerald-400 text-black"
                    : "bg-black text-neutral-300 border border-neutral-800 hover:border-neutral-600"
                    }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <FieldLabel>Description</FieldLabel>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add match details..."
              rows={4}
              className="w-full resize-none rounded-xl border border-neutral-800 bg-black px-4 py-3.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={handleCreateGame}
          disabled={submitting}
          className="mt-6 w-full rounded-xl bg-emerald-400 py-3.5 text-sm font-semibold text-black shadow-lg shadow-emerald-400/30 transition-transform active:scale-[0.99] hover:bg-emerald-300 disabled:opacity-50"
        >
          {submitting ? "Creating..." : "Create Game"}
        </button>
      </div>
    </div>
  );
}