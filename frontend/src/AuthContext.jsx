import React, { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "./api.js";

const AuthContext = createContext(null);
const storageKey = "geoassist-session";

function readSavedSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return saved?.token && saved?.user ? saved : null;
  } catch {
    localStorage.removeItem(storageKey);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSavedSession);
  const [checking, setChecking] = useState(Boolean(readSavedSession()));

  function logout() {
    localStorage.removeItem(storageKey);
    setSession(null);
    setChecking(false);
  }

  useEffect(() => {
    const onExpired = () => logout();
    window.addEventListener("geoassist:unauthorized", onExpired);
    return () => window.removeEventListener("geoassist:unauthorized", onExpired);
  }, []);

  useEffect(() => {
    if (!session?.token || !checking) return;
    let active = true;
    apiRequest("/auth/me", { token: session.token })
      .then(({ user }) => {
        if (!active) return;
        const restored = { token: session.token, user };
        localStorage.setItem(storageKey, JSON.stringify(restored));
        setSession(restored);
        setChecking(false);
      })
      .catch(() => {
        if (active) logout();
      });
    return () => { active = false; };
  }, [checking]);

  function login(data) {
    const nextSession = { token: data.token, user: data.user };
    localStorage.setItem(storageKey, JSON.stringify(nextSession));
    setSession(nextSession);
    setChecking(false);
  }

  return <AuthContext.Provider value={{ session, checking, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
