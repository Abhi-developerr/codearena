import { useEffect, useState } from "react";
import api from "../services/api";
import { AuthContext } from "./authContext";
import {
  clearAuthSession,
  readAuthSession,
  saveAuthSession,
} from "../services/authSession";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readAuthSession);

  useEffect(() => {
    function handleSessionExpired() {
      clearAuthSession();
      setSession(null);
    }

    window.addEventListener("codearena:session-expired", handleSessionExpired);
    return () =>
      window.removeEventListener(
        "codearena:session-expired",
        handleSessionExpired
      );
  }, []);

  async function login(credentials) {
    const response = await api.post("/users/login", credentials);
    saveAuthSession(response.data);
    setSession(response.data);
    return response.data;
  }

  async function register({ name, email, password }) {
    await api.post("/users", { name, email, password });
    return login({ email, password });
  }

  async function logout() {
    const currentSession = readAuthSession();

    try {
      if (currentSession?.refreshToken) {
        await api.post(
          "/users/logout",
          { refreshToken: currentSession.refreshToken },
          { skipAuthRefresh: true }
        );
      }
    } finally {
      clearAuthSession();
      setSession(null);
    }
  }

  return (
    <AuthContext.Provider value={{ session, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
