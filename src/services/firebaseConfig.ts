// Firebase setup (BONUS: score history in Cloud Firestore).
//
// 1. Go to https://console.firebase.google.com and create a project.
// 2. Add a "Web app" (</> icon) and copy its config values into the .env file.
// 3. Build > Firestore Database > Create database (test mode is fine for the demo).
//
// Until the .env values are filled in, the app keeps history on the device instead
// (AsyncStorage), so the app never crashes without Firebase.
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Firestore, getFirestore, initializeFirestore } from 'firebase/firestore';

// Keys come from the .env file in the project root (see .env.example).
// Expo replaces process.env.EXPO_PUBLIC_* with the real values when bundling.
export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
};

export const isFirebaseConfigured = !!firebaseConfig.apiKey && !!firebaseConfig.projectId;

let db: Firestore | null = null;

/** Lazily create the Firestore instance (only when Firebase is configured). */
export function getDb(): Firestore | null {
  if (!isFirebaseConfigured) return null;
  if (db) return db;
  const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  try {
    // Long polling is more reliable than WebChannel streaming in React Native.
    db = initializeFirestore(app, { experimentalForceLongPolling: true });
  } catch {
    db = getFirestore(app); // already initialised (e.g. after a fast refresh)
  }
  return db;
}
