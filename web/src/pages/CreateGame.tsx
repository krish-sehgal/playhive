import React, { type JSX, useState } from "react";
import { MapPin, Calendar, Clock, Minus, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import Logo from "../components/Logo";
import Avatar from "../components/Avatar";
import { createGame } from "../api/post";
import toast from "react-hot-toast";

// ---- Types ----------------------------------------------------------------

type Sport = "Football" | "Cricket" | "Badminton" | "Basketball" | "Tennis";
type SkillLevel = "Beginner" | "Intermediate" | "Advanced";

const SPORTS: Sport[] = ["Football", "Cricket", "Badminton", "Basketball", "Tennis"];
const SKILL_LEVELS: SkillLevel[] = ["Beginner", "Intermediate", "Advanced"];

// ---- Small building blocks --------------------------------------------------

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="mb-2 block text-sm text-neutral-400">{children}</label>;
}

// ---- Main component -----------------------------------------------------

export default function CreateGame(): JSX.Element {
  const [sport, setSport] = useState<Sport>("Football");
  const [location, setLocation] = useState("");
  const [coordinates, setCoordinates] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [date, setDate] = useState("2025-06-14");
  const [time, setTime] = useState("18:00");
  const [playersNeeded, setPlayersNeeded] = useState(4);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>("Intermediate");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handlePickLocation() {
    if (!navigator.geolocation) {
      setLocationError("Location isn't supported on this device.");
      return;
    }

    setLocating(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();

          const address =
            data?.display_name ??
            `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

          setLocation(address);
          setCoordinates([longitude, latitude]);
        } catch (err) {
          // Fall back to raw coordinates if reverse geocoding fails
          setLocation(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
          setCoordinates([longitude, latitude]);
        } finally {
          setLocating(false);
        }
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

  async function handleCreateGame() {
    if (!coordinates) {
      setLocationError("Please pick a location first.");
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
        coordinates: coordinates,
      },
    };

    try {
      await createGame(payload);
      alert("Game created successfully!");
      navigate("/");
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to create game")
      // alert(err.response?.data?.message || "Failed to create game");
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
          {/* <button
            onClick={handleCreateGame}
            disabled={submitting}
            className="rounded-xl bg-emerald-400 px-4 py-2 text-sm font-semibold text-black hover:bg-emerald-300 disabled:opacity-50"
          >
            {submitting ? "Creating..." : "Create Game"}
          </button> */}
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
          {/* Sport */}
          <div>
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

          {/* Location */}
          <div className="mt-5">
            <FieldLabel>Location</FieldLabel>
            <button
              type="button"
              onClick={handlePickLocation}
              disabled={locating}
              className={`flex w-full items-center gap-3 rounded-xl border bg-black px-4 py-3.5 text-left text-sm ${locationError ? 'border-red-500/50 text-red-400' : 'border-neutral-800 text-neutral-500'}`}
            >
              <MapPin size={16} className={`shrink-0 ${locationError ? 'text-red-400' : 'text-emerald-400'}`} />
              {locating ? "Locating..." : location || "Tap to pick location"}
            </button>
            {locationError && (
              <p className="mt-2 text-xs text-red-400">{locationError}</p>
            )}
          </div>

          {/* Date & Time */}
          <div className="mt-5 grid grid-cols-2 gap-4">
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
          <div className="mt-5">
            <FieldLabel>Players Needed</FieldLabel>
            <div className="flex items-center justify-between rounded-xl border border-neutral-800 bg-black px-4 py-3">
              <button
                type="button"
                onClick={() => setPlayersNeeded((n) => Math.max(1, n - 1))}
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
          <div className="mt-5">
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
          <div className="mt-5">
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