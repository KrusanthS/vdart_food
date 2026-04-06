import { createContext, useContext, useEffect, useState } from 'react';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // Firebase user
  const [dbUser, setDbUser] = useState(null);   // MongoDB user (with role)
  const [loading, setLoading] = useState(true);

  // On Firebase auth state change, sync with our backend
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const idToken = await firebaseUser.getIdToken();
          const res = await axios.post(`${API_URL}/auth/google`, { idToken });
          setDbUser(res.data.user);
          localStorage.setItem('dbUser', JSON.stringify(res.data.user));
        } catch (err) {
          console.error('Backend sync failed:', err);
        }
      } else {
        setUser(null);
        setDbUser(null);
        localStorage.removeItem('dbUser');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      throw error;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setDbUser(null);
  };

  // Helper to get ID token for authenticated API calls
  const getIdToken = async () => {
    if (user) return await user.getIdToken();
    return null;
  };

  return (
    <AuthContext.Provider value={{ user, dbUser, loading, signInWithGoogle, logout, getIdToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
