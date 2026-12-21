import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" }
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem("deploytrack_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401 && !["/auth/login", "/auth/register"].includes(error.config?.url)) {
      localStorage.removeItem("deploytrack_token");
      localStorage.removeItem("deploytrack_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const errorMessage = error => error.response?.data?.message || error.message || "Something went wrong.";
export default api;
