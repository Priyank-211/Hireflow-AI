import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/applications`;

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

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

export const applyToJob = (jobId, file) => {
  const formData = new FormData();
  formData.append("jobId", jobId);
  formData.append("resume", file);
  return apiClient.post("/", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const getMyApplications = () => {
  return apiClient.get("/my");
};

export const getRecruiterApplications = () => {
  return apiClient.get("/recruiter");
};

export const getApplicationDetails = (id) => {
  return apiClient.get(`/${id}`);
};

export const retryApplicationScreening = (id) => {
  return apiClient.post(`/${id}/retry`);
};
