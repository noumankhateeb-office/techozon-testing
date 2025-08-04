import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const adminConfig = {
  credential: cert({
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
    clientEmail: process.env.NEXT_PUBLIC_FIREBASE_CLIENT_EMAIL!,
    privateKey: process.env.NEXT_PUBLIC_FIREBASE_PRIVATE_KEY!.replace(/\\n/g, '\n'),
  }),
};

export const admin =
  getApps().length === 0 ? initializeApp(adminConfig) : getApps()[0];

export const adminAuth = getAuth(admin);
export const adminDB = getFirestore(admin);
