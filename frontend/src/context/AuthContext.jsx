import { createContext, useContext, useEffect, useState } from 'react';
import { auth, googleProvider } from '../firebase';
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail
} from 'firebase/auth';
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

  const login = async (email, password) => {
    if (email === 'admin@vdart.com' && password === 'admin') {
      const dummyUser = { email: 'vdartadmin@gmail.com', displayName: 'Admin User', uid: 'dummy-admin-uid' };
      setUser(dummyUser);
      // Fetch DB user manually for the dummy admin
      try {
        const res = await axios.post(`${API_URL}/auth/google`, { idToken: 'dummy-admin-token' });
        setDbUser(res.data.user);
        localStorage.setItem('dbUser', JSON.stringify(res.data.user));
      } catch (err) {
        console.error('Dummy admin sync failed:', err);
      }
      return Promise.resolve();
    }
    return signInWithEmailAndPassword(auth, email, password);
  };

  const register = (email, password) => {
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const resetPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setDbUser(null);
  };

  // Helper to get ID token for authenticated API calls
  const getIdToken = async () => {
    if (user?.uid === 'dummy-admin-uid') return 'dummy-admin-token';
    if (user) return await user.getIdToken();
    return null;
  };

  return (
    <AuthContext.Provider value={{ user, dbUser, loading, signInWithGoogle, login, register, resetPassword, logout, getIdToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

export default AuthContext;
