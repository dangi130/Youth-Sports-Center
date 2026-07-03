import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client.js";

const AuthContext = createContext(null);

const readStoredAuth = () => {
  try {
    const stored = localStorage.getItem("sports-auth");
    return stored ? JSON.parse(stored) : null;
  } catch {
    localStorage.removeItem("sports-auth");
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(readStoredAuth);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (auth) {
      localStorage.setItem("sports-auth", JSON.stringify(auth));
    } else {
      localStorage.removeItem("sports-auth");
    }
  }, [auth]);

  const login = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", payload);
      setAuth(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      return await api.post("/auth/register", payload).then((response) => response.data);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => setAuth(null);

  return (
    <AuthContext.Provider value={{ auth, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
