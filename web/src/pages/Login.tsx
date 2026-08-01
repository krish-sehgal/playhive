import { GoogleAuthProvider, signInWithPopup } from "firebase/auth"
import { auth } from "../firebase";

const provider = new GoogleAuthProvider();

function Login() {
    async function handleGoogleLogin() {
        const result = await signInWithPopup(auth, provider);
        const token = await result.user.getIdToken();
        console.log(token);
    }
    return (
        <div>
            <h1>login page</h1>
            {/* <p>User Token: {token && 'no'}</p> */}
            <button onClick={handleGoogleLogin}>login with google</button>
        </div>
    )
}

export default Login