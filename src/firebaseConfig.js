import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getDatabase } from "firebase/database"; // <--- 1. Ye zaroori hai Realtime DB ke liye
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth"

const firebaseConfig = {
  apiKey: "AIzaSyBcndgRjivwH5fqFXe1CrjADl3umdP7W0c",
  authDomain: "goodone-2k26.firebaseapp.com",
  databaseURL: "https://goodone-2k26-default-rtdb.firebaseio.com",
  projectId: "goodone-2k26",
  storageBucket: "goodone-2k26.firebasestorage.app",
  messagingSenderId: "866924735536",
  appId: "1:866924735536:web:81a1731516a27d93b7d1f5",
  measurementId: "G-G1K68YZNB1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// --- Exports ---
export const rtdb = getDatabase(app);
export const analytics = getAnalytics(app); 
export const storage = getStorage(app);
export const auth = getAuth(app);

export default app;