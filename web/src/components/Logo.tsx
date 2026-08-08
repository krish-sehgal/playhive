import { Circle } from "lucide-react";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <span className="text-lg font-bold text-white">PlayHive</span>
      <Circle size={7} className="fill-emerald-400 text-emerald-400" />
    </div>
  );
}