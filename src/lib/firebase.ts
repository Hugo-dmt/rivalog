import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Import the Firebase configuration
import firebaseConfig from '../../firebase-applet-config.json';

// Only initialize if we have an API key
let app;
let auth: any = null;
let db: any = null;

try {
  if (firebaseConfig.apiKey) {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    // Respect the named database if provided in config
    db = getFirestore(app, (firebaseConfig as any).firestoreDatabaseId || '(default)');
  } else {
    console.warn("Firebase configuration is missing. Authentication and database features will be disabled.");
  }
} catch (error) {
  console.error("Error initializing Firebase:", error);
}

export { auth, db };
