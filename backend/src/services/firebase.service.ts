import { auth } from '../config/firebase.js';

export const verifyFirebaseToken = async (token: string) => {
    return await auth.verifyIdToken(token);
}