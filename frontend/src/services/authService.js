import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth`;

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Centralized request interceptor to inject Authorization headers automatically
apiClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const loginUser = (userData) => {
  return apiClient.post("/login", userData);
};

export const registerUser = (userData) => {
  return apiClient.post("/register", userData);
};

export const getProfile = (token) => {
  // Backward compatibility: use passed token if present, otherwise default to interceptor's token
  return apiClient.get("/profile", {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
};

export default apiClient;
