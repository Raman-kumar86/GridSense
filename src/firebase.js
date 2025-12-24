import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "mock_key",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "mock_auth_domain",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "mock_project_id",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "mock_storage_bucket",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "mock_app_id",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "mock_measurement_id",
};

console.log("Initializing Firebase with project:", firebaseConfig.projectId);

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
let analytics;

if (typeof window !== "undefined" && firebaseConfig.apiKey !== "mock_key") {
  // Only init analytics on client side and if key is real
  try {
    analytics = getAnalytics(app);
  } catch (e) {
    console.warn("Analytics failed to load:", e);
  }
}

export { auth, googleProvider, analytics };
export default app;
