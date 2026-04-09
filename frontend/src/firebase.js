// Firebase configuration
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBu8Af0tzIQHDrLQwaoCBNUdEX79nRWSes",
  authDomain: "food-delivery-58944.firebaseapp.com",
  projectId: "food-delivery-58944",
  storageBucket: "food-delivery-58944.firebasestorage.app",
  messagingSenderId: "590456064159",
  appId: "1:590456064159:web:febc14f0b2ccd777597aaa",
  measurementId: "G-0TLSMK67EV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Essential exports for AuthContext.jsx
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export default app;