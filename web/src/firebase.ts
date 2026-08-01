import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// TODO: Replace the following with your app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAdO7ukzTcmXp5zULzNa8X8FfraWsGbnCQ",
    authDomain: "playhive0.firebaseapp.com",
    projectId: "playhive0",
    storageBucket: "playhive0.firebasestorage.app",
    messagingSenderId: "50598329923",
    appId: "1:50598329923:web:e68e1e33782ee592029ef6"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app)