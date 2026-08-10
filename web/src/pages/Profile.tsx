import { useNavigate } from "react-router-dom"

function Profile() {
    const navigate = useNavigate()
    return (
        <div className="bg-black flex flex-col justify-center items-center h-screen gap-3">
            <h1 className="text-white text-2xl">Profile page in working</h1>
            <button
                className="bg-emerald-400 rounded p-2 cursor-pointer"
                onClick={() => {
                    navigate('/');
                }}>
                Back to Home
            </button>
        </div>
    )
}

export default Profile
