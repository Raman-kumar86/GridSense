import React, { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    // Force load after 2s if Firebase is stuck (e.g. invalid keys)
    const timeout = setTimeout(() => {
      if (mounted) {
        console.warn("Auth listener timed out - releasing UI");
        setLoading(false);
      }
    }, 2000);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      clearTimeout(timeout);
      if (!mounted) return;

      if (user) {
        // Fetch MongoDB Profile (for isPremium status)
        try {
          // Use hardcoded localhost if VITE_API_URL not set in this context, or pass it via props/config
          // Ideally use import.meta.env.VITE_API_URL but fallback to localhost:5000
          const API =
            import.meta.env.VITE_API_URL || "http://localhost:5000/api";
          const res = await fetch(`${API}/user/${user.uid}`);
          if (res.ok) {
            const mongoProfile = await res.json();
            // Merge Firebase User + MongoDB Profile
            setCurrentUser({ ...user, ...mongoProfile });
          } else {
            console.warn("Failed to fetch user profile, using basic auth");
            setCurrentUser(user);
          }
        } catch (err) {
          console.error("Auth Profile Sync Error:", err);
          setCurrentUser(user);
        }
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      clearTimeout(timeout);
      unsubscribe();
    };
  }, []);

  const logout = () => {
    return signOut(auth);
  };

  const value = {
    currentUser,
    logout,
  };

  console.log("AuthProvider render. Loading:", loading, "User:", currentUser?.email);
  return (
    <AuthContext.Provider value={value}>
      {!loading ? children : <div id="auth-loading">Loading Auth...</div>}
    </AuthContext.Provider>
  );
}
