
import { initializeApp } from "firebase/app";

// Firebase configuration
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: "real-estate-website-368c4.firebaseapp.com",
    projectId: "real-estate-website-368c4",
    storageBucket: "real-estate-website-368c4.firebasestorage.app",
    messagingSenderId: "185173163772",
    appId: "1:185173163772:web:4962d1c945b4815d2a6179"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase app
export { app };
