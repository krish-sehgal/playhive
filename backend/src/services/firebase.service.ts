import { auth } from '../config/firebase.js';

export const verifyFirebaseToken = async (token: string) => {
    try {
        const decodedToken = await auth.verifyIdToken(token);
        return decodedToken;
    } catch (error) {
        console.error('Error verifying Firebase token:', error);
        throw new Error('Invalid token');
    }
}