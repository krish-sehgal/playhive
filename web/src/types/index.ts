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