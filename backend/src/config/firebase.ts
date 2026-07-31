import { initializeApp, cert, getApps } from 'firebase-admin';
import { getAuth } from 'firebase-admin/auth';

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT as string);

const app = getApps().length === 0
    ? initializeApp({
        credential: cert(serviceAccount),
    })
    : getApps()[0];

export const auth = getAuth(app);
export default app;