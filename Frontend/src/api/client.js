import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

const apiOrigin = import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") || "";

export const getAssetUrl = (path) => {
  if (!path || path.startsWith("http")) {
    return path;
  }

  return `${apiOrigin}${path}`;
};

const readStoredAuth = () => {
  try {
    const stored = localStorage.getItem("sports-auth");
    return stored ? JSON.parse(stored) : null;
  } catch {
    localStorage.removeItem("sports-auth");
    return null;
  }
};

api.interceptors.request.use((config) => {
  const parsed = readStoredAuth();

  if (parsed?.token) {
    config.headers.Authorization = `Bearer ${parsed.token}`;
  }

  return config;
});

export default api;
