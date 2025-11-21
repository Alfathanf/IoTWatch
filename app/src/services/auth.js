import React, { createContext, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { BACKEND_URL } from "./config.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const t = await SecureStore.getItemAsync("auth_token");
      setToken(t);
      setLoading(false);
    })();
  }, []);

  async function login(username, password) {
    if (!BACKEND_URL) throw new Error("BACKEND_URL is not configured in expo config");
    const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `Login failed (${res.status})`);
    }

    const data = await res.json();
    if (!data.token) throw new Error("No token returned from server");
    await SecureStore.setItemAsync("auth_token", data.token);
    setToken(data.token);
    return data.token;
  }

  async function logout() {
    await SecureStore.deleteItemAsync("auth_token");
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
