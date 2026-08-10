export type Sport = "Football" | "Cricket" | "Badminton" | "Basketball" | "Tennis" | "Frisbee";

export interface Game {
  id: string;
  sport: Sport;
  time: string;
  distanceKm: number;
  host: string;
  level: "Beginner" | "Intermediate" | "Advanced";
}

export interface Feature {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  description: string;
}

interface Player {
  id: string;
  name: string;
  initial: string;
}

export interface GameDetails {
  sport: string;
  title: string;
  date: string;
  time: string;
  location: string;
  distanceKm: number;
  skillLevel: "Beginner" | "Intermediate" | "Advanced";
  host: { name: string; initial: string };
  playersNeeded: number;
  players: Player[];
  description: string;
}