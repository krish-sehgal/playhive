import { HomeIcon, Plus, User } from "lucide-react"
import { Link } from "react-router-dom"

function BottomNavbar() {
    return (
        <div className="flex items-center justify-around border-t border-neutral-900 bg-black/95 py-3 fixed bottom-0 w-full">
            {[
                { icon: HomeIcon, label: "Home", path: "/" },
                { icon: Plus, label: "Create", path: "/create" },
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
    )
}

export default BottomNavbar